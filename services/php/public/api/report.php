<?php
require_once __DIR__ . '/../../src/db.php';
require_once __DIR__ . '/../../src/report_renderer.php';
cors();

$method = $_SERVER['REQUEST_METHOD'];
if ($method === 'GET') {
    $id = clean_string($_GET['id'] ?? '', 120);
    if ($id === '') respond_error('Missing report id.', 400);
    $stmt = db()->prepare('SELECT * FROM reports WHERE id = ?');
    $stmt->execute([$id]);
    $row = $stmt->fetch();
    if (!$row) {
        http_response_code(404);
        header('Content-Type: text/html; charset=utf-8');
        echo '<h1>Report not found</h1><p>This report snapshot does not exist or has expired.</p>';
        exit;
    }
    header('Content-Type: text/html; charset=utf-8');
    echo render_report($row);
    exit;
}

if ($method === 'POST') {
    $body = json_input();
    $payload = $body['payload'] ?? null;
    if (!is_array($payload)) respond_error('payload must be an object.', 400);
    $json = json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    if ($json === false) respond_error('Unable to encode payload.', 400);
    if (strlen($json) > 500000) respond_error('payload is too large.', 413);
    $id = make_id('rpt');
    $profile = $payload['profile'] ?? [];
    if (!is_array($profile)) $profile = [];
    $stmt = db()->prepare('INSERT INTO reports (id,profile_name,target_role,payload,created_at) VALUES (?,?,?,?,?)');
    $stmt->execute([
        $id,
        clean_string($profile['name'] ?? 'Learner', 120),
        clean_string($profile['targetRole'] ?? '', 120),
        $json,
        gmdate('c'),
    ]);
    $forwardedProto = $_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '';
    $isHttps = $forwardedProto === 'https' || (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off');
    $scheme = $isHttps ? 'https' : 'http';
    $host = $_SERVER['HTTP_HOST'] ?? 'localhost:8080';
    respond_json(['ok' => true, 'id' => $id, 'reportUrl' => "{$scheme}://{$host}/api/report.php?id={$id}"], 201);
}

respond_error('Method not allowed.', 405);
