<?php
declare(strict_types=1);
require_once __DIR__ . '/../src/bootstrap.php';
cors();
header('Content-Type: text/html; charset=utf-8');
?>
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>EduPath AI PHP Service</title>
<style>
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #f5f7f4; color: #1d2b22; font: 15px/1.6 system-ui, sans-serif; }
  main { max-width: 720px; padding: 36px; }
  h1 { margin: 0; font-size: 28px; color: #1f3a2e; }
  code { background: #e8efe8; padding: 2px 6px; border-radius: 6px; }
  a { color: #2f6b4f; }
</style>
</head>
<body>
<main>
  <h1>EduPath AI PHP service is running.</h1>
  <p>This sidecar stores feedback, report snapshots and the resource catalog.</p>
  <p>Check <a href="/api/health.php"><code>/api/health.php</code></a> or open <a href="/admin/index.php"><code>/admin/index.php</code></a>.</p>
</main>
</body>
</html>
