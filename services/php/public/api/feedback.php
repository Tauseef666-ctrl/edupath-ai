<?php
require_once __DIR__ . '/../../src/db.php';
cors();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') respond_error('Method not allowed.', 405);
$body = json_input();
$message = clean_string($body['message'] ?? '', 3000);
if (strlen($message) < 5) respond_error('Please write at least 5 characters.', 400);
$kind = clean_string($body['kind'] ?? 'general', 40);
$allowed = ['bug', 'idea', 'mentor', 'general'];
if (!in_array($kind, $allowed, true)) $kind = 'general';
$id = make_id('fb');
$stmt = db()->prepare('INSERT INTO feedback (id,name,email,kind,message,page,created_at) VALUES (?,?,?,?,?,?,?)');
$stmt->execute([
    $id,
    clean_string($body['name'] ?? '', 120),
    clean_string($body['email'] ?? '', 160),
    $kind,
    $message,
    clean_string($body['page'] ?? '', 200),
    gmdate('c'),
]);
respond_json(['ok' => true, 'id' => $id, 'message' => 'Thanks — your feedback was saved.'], 201);
