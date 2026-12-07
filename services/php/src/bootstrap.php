<?php
declare(strict_types=1);

date_default_timezone_set('UTC');

define('EDUPATH_BASE_DIR', dirname(__DIR__));
define('EDUPATH_DATA_DIR', EDUPATH_BASE_DIR . '/data');
define('EDUPATH_DB_PATH', EDUPATH_DATA_DIR . '/edupath.sqlite');

function envv(string $key, string $default): string {
    $v = getenv($key);
    if ($v === false || $v === '') return $default;
    return $v;
}

function allowed_origins(): array {
    $raw = envv('EDUPATH_ALLOWED_ORIGINS', 'http://localhost:3000,http://127.0.0.1:3000,https://edupath-ai-alpha.vercel.app');
    $parts = array_filter(array_map('trim', explode(',', $raw)));
    return array_values($parts);
}

function cors(): void {
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    $allowed = allowed_origins();
    // Loopback origins are always allowed, on any port, so local dev servers
    // (3000, 3200, 8080, ...) work without extra configuration.
    $isLoopback = $origin !== '' && preg_match(
        '#^https?://(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$#',
        $origin
    ) === 1;
    if ($origin && ($isLoopback || in_array('*', $allowed, true) || in_array($origin, $allowed, true))) {
        header('Access-Control-Allow-Origin: ' . $origin);
        header('Vary: Origin');
        header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
        header('Access-Control-Allow-Headers: Content-Type, Authorization');
    }
    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
        http_response_code(204);
        exit;
    }
}

function json_input(): array {
    $raw = file_get_contents('php://input') ?: '';
    if (trim($raw) === '') return [];
    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}

function respond_json($data, int $status = 200): void {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

function respond_error(string $message, int $status = 400): void {
    respond_json(['ok' => false, 'error' => $message], $status);
}

function clean_string($v, int $max = 2000): string {
    $s = is_string($v) ? $v : '';
    $s = trim($s);
    if (strlen($s) > $max) $s = substr($s, 0, $max);
    return $s;
}

function require_admin(): void {
    $user = envv('EDUPATH_ADMIN_USER', 'admin');
    $pass = envv('EDUPATH_ADMIN_PASS', 'edupath2026');
    $givenUser = $_SERVER['PHP_AUTH_USER'] ?? '';
    $givenPass = $_SERVER['PHP_AUTH_PW'] ?? '';
    if (!hash_equals($user, $givenUser) || !hash_equals($pass, $givenPass)) {
        header('WWW-Authenticate: Basic realm="EduPath Admin"');
        header('Content-Type: text/plain; charset=utf-8');
        http_response_code(401);
        echo 'Authentication required.';
        exit;
    }
}

function e(string $v): string {
    return htmlspecialchars($v, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}
