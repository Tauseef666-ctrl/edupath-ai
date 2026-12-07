<?php
declare(strict_types=1);
require_once __DIR__ . '/../../src/db.php';
require_admin();

$pdo = db();
$feedback = $pdo->query('SELECT id,name,email,kind,message,page,created_at FROM feedback ORDER BY created_at DESC LIMIT 100')->fetchAll();
$reports = $pdo->query('SELECT id,profile_name,target_role,created_at FROM reports ORDER BY created_at DESC LIMIT 100')->fetchAll();
$feedbackCount = (int)$pdo->query('SELECT COUNT(*) FROM feedback')->fetchColumn();
$reportCount = (int)$pdo->query('SELECT COUNT(*) FROM reports')->fetchColumn();
$resources = (int)$pdo->query('SELECT COUNT(*) FROM resources')->fetchColumn();
?>
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>EduPath AI · Admin</title>
<style>
  :root { color-scheme: light; }
  * { box-sizing: border-box; }
  body { margin: 0; background: #f5f7f4; color: #1d2b22; font: 14px/1.5 system-ui, -apple-system, Segoe UI, sans-serif; }
  header { background: #173b2d; color: white; padding: 22px 28px; }
  header h1 { margin: 0; font-size: 20px; letter-spacing: -.02em; }
  header p { margin: 4px 0 0; color: #c9d8cf; font-size: 13px; }
  main { max-width: 1200px; margin: 28px auto; padding: 0 20px 48px; }
  .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin-bottom: 24px; }
  .stat, .panel { background: white; border: 1px solid #dfe5dd; border-radius: 14px; padding: 18px; }
  .stat b { display: block; font-size: 26px; color: #2f6b4f; }
  .stat span { color: #5f6f63; }
  h2 { font-size: 16px; margin: 28px 0 10px; }
  table { width: 100%; border-collapse: collapse; background: white; border: 1px solid #dfe5dd; border-radius: 14px; overflow: hidden; }
  th, td { padding: 10px 12px; text-align: left; border-bottom: 1px solid #eef1ec; vertical-align: top; }
  th { background: #f0f5f0; color: #42604e; font-size: 12px; text-transform: uppercase; letter-spacing: .05em; }
  tr:last-child td { border-bottom: 0; }
  a { color: #2f6b4f; }
  .muted { color: #6c786d; }
  @media (max-width: 760px) { .stats { grid-template-columns: 1fr; } table { display: block; overflow-x: auto; } }
</style>
</head>
<body>
<header>
  <h1>EduPath AI · Admin</h1>
  <p>Saved feedback, report snapshots, and the PHP resource catalog.</p>
</header>
<main>
  <section class="stats">
    <div class="stat"><b><?= $feedbackCount ?></b><span>feedback entries</span></div>
    <div class="stat"><b><?= $reportCount ?></b><span>report snapshots</span></div>
    <div class="stat"><b><?= $resources ?></b><span>catalogued resources</span></div>
  </section>

  <h2>Feedback inbox</h2>
  <?php if (count($feedback) === 0): ?>
    <div class="panel muted">No feedback yet. Submissions from the app will appear here.</div>
  <?php else: ?>
  <table>
    <thead><tr><th>When</th><th>From</th><th>Type</th><th>Message</th><th>Page</th></tr></thead>
    <tbody>
      <?php foreach ($feedback as $f): ?>
        <tr>
          <td class="muted"><?= e((string)$f['created_at']) ?></td>
          <td><?= e((string)($f['name'] ?: 'Anonymous')) ?><br><span class="muted"><?= e((string)($f['email'] ?: '—')) ?></span></td>
          <td><?= e((string)$f['kind']) ?></td>
          <td><?= nl2br(e((string)$f['message'])) ?></td>
          <td><?= e((string)($f['page'] ?: '—')) ?></td>
        </tr>
      <?php endforeach; ?>
    </tbody>
  </table>
  <?php endif; ?>

  <h2>Report snapshots</h2>
  <?php if (count($reports) === 0): ?>
    <div class="panel muted">No reports yet. “Export report” from Progress creates one here.</div>
  <?php else: ?>
  <table>
    <thead><tr><th>When</th><th>Learner</th><th>Target role</th><th>ID</th><th>Report</th></tr></thead>
    <tbody>
      <?php foreach ($reports as $r): ?>
        <tr>
          <td class="muted"><?= e((string)$r['created_at']) ?></td>
          <td><?= e((string)($r['profile_name'] ?: 'Learner')) ?></td>
          <td><?= e((string)($r['target_role'] ?: '—')) ?></td>
          <td><?= e((string)$r['id']) ?></td>
          <td><a href="../api/report.php?id=<?= urlencode((string)$r['id']) ?>" target="_blank" rel="noopener">Open →</a></td>
        </tr>
      <?php endforeach; ?>
    </tbody>
  </table>
  <?php endif; ?>
</main>
</body>
</html>
