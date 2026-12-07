<?php
declare(strict_types=1);
require_once __DIR__ . '/bootstrap.php';

function db(): PDO {
    static $pdo = null;
    if ($pdo instanceof PDO) return $pdo;
    if (!is_dir(EDUPATH_DATA_DIR)) {
        mkdir(EDUPATH_DATA_DIR, 0777, true);
    }
    $pdo = new PDO('sqlite:' . EDUPATH_DB_PATH);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
    $pdo->exec('PRAGMA journal_mode = WAL;');
    migrate($pdo);
    seed_resources($pdo);
    return $pdo;
}

function migrate(PDO $pdo): void {
    $pdo->exec('CREATE TABLE IF NOT EXISTS reports (
        id TEXT PRIMARY KEY,
        profile_name TEXT,
        target_role TEXT,
        payload TEXT NOT NULL,
        created_at TEXT NOT NULL
    )');
    $pdo->exec('CREATE TABLE IF NOT EXISTS feedback (
        id TEXT PRIMARY KEY,
        name TEXT,
        email TEXT,
        kind TEXT,
        message TEXT NOT NULL,
        page TEXT,
        created_at TEXT NOT NULL
    )');
    $pdo->exec('CREATE TABLE IF NOT EXISTS resources (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        type TEXT NOT NULL,
        url TEXT NOT NULL,
        skill_id TEXT NOT NULL,
        difficulty TEXT NOT NULL,
        duration_minutes INTEGER NOT NULL,
        description TEXT NOT NULL
    )');
}

function seed_resources(PDO $pdo): void {
    $count = (int)$pdo->query('SELECT COUNT(*) FROM resources')->fetchColumn();
    if ($count > 0) return;
    $seedFile = EDUPATH_BASE_DIR . '/src/resources_seed.json';
    if (!is_file($seedFile)) return;
    $items = json_decode((string)file_get_contents($seedFile), true);
    if (!is_array($items)) return;
    $stmt = $pdo->prepare('INSERT OR IGNORE INTO resources (id,title,type,url,skill_id,difficulty,duration_minutes,description)
        VALUES (:id,:title,:type,:url,:skill_id,:difficulty,:duration_minutes,:description)');
    $pdo->beginTransaction();
    foreach ($items as $r) {
        if (!is_array($r)) continue;
        $stmt->execute([
            ':id' => clean_string($r['id'] ?? '', 100),
            ':title' => clean_string($r['title'] ?? '', 200),
            ':type' => clean_string($r['type'] ?? 'article', 40),
            ':url' => clean_string($r['url'] ?? '', 500),
            ':skill_id' => clean_string($r['skillId'] ?? ($r['skill_id'] ?? ''), 80),
            ':difficulty' => clean_string($r['difficulty'] ?? 'beginner', 40),
            ':duration_minutes' => (int)($r['durationMinutes'] ?? ($r['duration_minutes'] ?? 60)),
            ':description' => clean_string($r['description'] ?? '', 500),
        ]);
    }
    $pdo->commit();
}

function make_id(string $prefix): string {
    return $prefix . '_' . bin2hex(random_bytes(6));
}
