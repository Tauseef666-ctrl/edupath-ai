<?php
require_once __DIR__ . '/../../src/db.php';
cors();

if ($_SERVER['REQUEST_METHOD'] !== 'GET') respond_error('Method not allowed.', 405);
$skill = clean_string($_GET['skillId'] ?? '', 80);
$sql = 'SELECT id,title,type,url,skill_id AS skillId,difficulty,duration_minutes AS durationMinutes,description FROM resources';
$params = [];
if ($skill !== '' && $skill !== 'all') { $sql .= ' WHERE skill_id = ?'; $params[] = $skill; }
$sql .= ' ORDER BY skill_id ASC, difficulty ASC, title ASC LIMIT 500';
$stmt = db()->prepare($sql);
$stmt->execute($params);
$items = $stmt->fetchAll();
foreach ($items as &$r) { $r['durationMinutes'] = (int)$r['durationMinutes']; }
unset($r);
respond_json(['ok' => true, 'resources' => $items, 'count' => count($items)]);
