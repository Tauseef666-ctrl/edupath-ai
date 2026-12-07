<?php
require_once __DIR__ . '/../../src/db.php';
cors();
try {
    $pdo = db();
    $count = (int)$pdo->query('SELECT COUNT(*) FROM resources')->fetchColumn();
    respond_json([
        'ok' => true,
        'service' => 'edupath-php',
        'time' => gmdate('c'),
        'resources' => $count,
    ]);
} catch (Throwable $e) {
    respond_error('Health check failed: ' . $e->getMessage(), 500);
}
