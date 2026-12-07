<?php
declare(strict_types=1);
require_once __DIR__ . '/bootstrap.php';

function render_report(array $row): string {
    $payload = json_decode($row['payload'] ?? '{}', true);
    if (!is_array($payload)) $payload = [];
    $profile = $payload['profile'] ?? [];
    $plan = $payload['plan'] ?? [];
    $gaps = $payload['skillGaps'] ?? [];
    $results = $payload['assessmentResults'] ?? [];
    $changes = $payload['planChanges'] ?? [];

    $name = e((string)($profile['name'] ?? $row['profile_name'] ?? 'Learner'));
    $role = e((string)($profile['targetRole'] ?? $row['target_role'] ?? 'Target role'));
    $createdRaw = (string)($row['created_at'] ?? '');
    $createdTs = strtotime($createdRaw);
    $created = e($createdTs ? gmdate('j M Y, H:i', $createdTs) . ' UTC' : $createdRaw);
    $version = e((string)($plan['version'] ?? '1'));
    $tasks = is_array($plan['tasks'] ?? null) ? $plan['tasks'] : [];
    $total = count($tasks);
    $done = 0;
    foreach ($tasks as $t) { if (($t['status'] ?? '') === 'completed') $done++; }
    $progress = $total > 0 ? (int)round(($done / $total) * 100) : 0;

    $gapRows = '';
    if (is_array($gaps)) {
        foreach (array_slice($gaps, 0, 12) as $g) {
            $skill = e((string)($g['skill']['name'] ?? $g['skillId'] ?? 'Skill'));
            $cur = (int)($g['currentLevel'] ?? 0);
            $req = (int)($g['requiredLevel'] ?? 0);
            $gap = (int)($g['gap'] ?? 0);
            $prio = e((string)($g['priority'] ?? ''));
            $gapRows .= "<tr><td>{$skill}</td><td>{$cur}/5</td><td>{$req}/5</td><td>{$gap}</td><td>{$prio}</td></tr>";
        }
    }
    if ($gapRows === '') $gapRows = '<tr><td colspan="5">No gap analysis recorded.</td></tr>';

    $resultRows = '';
    if (is_array($results)) {
        foreach (array_slice($results, 0, 10) as $r) {
            $aid = e((string)($r['assessmentId'] ?? 'assessment'));
            $score = (int)($r['score'] ?? 0);
            $status = e((string)($r['status'] ?? ''));
            $weak = '';
            if (is_array($r['weakConcepts'] ?? null)) $weak = e(implode(', ', $r['weakConcepts']));
            $resultRows .= "<tr><td>{$aid}</td><td>{$score}%</td><td>{$status}</td><td>{$weak}</td></tr>";
        }
    }
    if ($resultRows === '') $resultRows = '<tr><td colspan="4">No assessments recorded yet.</td></tr>';

    $changeRows = '';
    if (is_array($changes)) {
        foreach (array_slice($changes, 0, 10) as $c) {
            $summary = e((string)($c['summary'] ?? 'Plan update'));
            $status = e((string)($c['status'] ?? ''));
            $reason = e((string)($c['reason'] ?? ''));
            $changeRows .= "<tr><td>{$summary}</td><td>{$status}</td><td>{$reason}</td></tr>";
        }
    }
    if ($changeRows === '') $changeRows = '<tr><td colspan="3">No adaptive changes recorded yet.</td></tr>';

    $taskRows = '';
    foreach (array_slice($tasks, 0, 20) as $t) {
        $week = (int)($t['week'] ?? 0);
        $title = e((string)($t['title'] ?? 'Task'));
        $status = e((string)($t['status'] ?? 'pending'));
        $kind = e((string)($t['kind'] ?? 'learn'));
        $taskRows .= "<tr><td>Week {$week}</td><td>{$title}</td><td>{$kind}</td><td>{$status}</td></tr>";
    }
    if ($taskRows === '') $taskRows = '<tr><td colspan="4">No plan tasks recorded.</td></tr>';

    return "<!doctype html>
<html lang='en'>
<head>
<meta charset='utf-8'>
<meta name='viewport' content='width=device-width,initial-scale=1'>
<title>EduPath AI Progress Report - {$name}</title>
<style>
  body{font-family:Georgia,'Times New Roman',serif;margin:0;background:#f6f7f4;color:#1f2a1f;}
  .page{max-width:980px;margin:32px auto;background:#fff;padding:40px 44px;border:1px solid #d9e0d6;border-radius:16px;}
  h1{margin:0;font-size:32px;color:#1f3a2e;} h2{margin-top:28px;font-size:18px;color:#1f3a2e;border-bottom:1px solid #d9e0d6;padding-bottom:6px;}
  .meta{color:#55665a;margin-top:8px;font-size:14px;}
  .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-top:20px;}
  .stat{background:#f3f7f2;border:1px solid #d9e0d6;border-radius:12px;padding:14px;}
  .stat .n{font-size:24px;font-weight:700;color:#2f6b4f;} .stat .l{font-size:12px;color:#55665a;margin-top:4px;}
  table{width:100%;border-collapse:collapse;margin-top:10px;font-size:13px;}
  th,td{border:1px solid #d9e0d6;padding:8px 10px;text-align:left;vertical-align:top;}
  th{background:#f3f7f2;color:#1f3a2e;}
  .note{margin-top:24px;padding:14px 16px;background:#fbfaf6;border-left:4px solid #c8a96a;font-size:13px;color:#55665a;}
  .print{display:inline-block;margin-top:18px;padding:10px 14px;background:#2f6b4f;color:#fff;border-radius:10px;text-decoration:none;font-family:system-ui,sans-serif;font-size:13px;}
  @media print{.print{display:none}.page{margin:0;border:none;border-radius:0}}
  @media (max-width:700px){.grid{grid-template-columns:1fr 1fr}.page{padding:24px}}
</style>
</head>
<body>
  <div class='page'>
    <h1>EduPath AI — Progress Report</h1>
    <div class='meta'>Learner: <strong>{$name}</strong> · Target role: <strong>{$role}</strong> · Generated: {$created} · Plan version: v{$version}</div>
    <div class='grid'>
      <div class='stat'><div class='n'>{$progress}%</div><div class='l'>Journey progress</div></div>
      <div class='stat'><div class='n'>{$done}/{$total}</div><div class='l'>Tasks completed</div></div>
      <div class='stat'><div class='n'>" . count(is_array($results)?$results:[]) . "</div><div class='l'>Assessments recorded</div></div>
      <div class='stat'><div class='n'>" . count(is_array($changes)?$changes:[]) . "</div><div class='l'>Adaptive changes</div></div>
    </div>

    <h2>Skill gap snapshot</h2>
    <table><thead><tr><th>Skill</th><th>Current</th><th>Required</th><th>Gap</th><th>Priority</th></tr></thead><tbody>{$gapRows}</tbody></table>

    <h2>Assessment evidence</h2>
    <table><thead><tr><th>Assessment</th><th>Score</th><th>Status</th><th>Weak concepts</th></tr></thead><tbody>{$resultRows}</tbody></table>

    <h2>Adaptive plan changes</h2>
    <table><thead><tr><th>Change</th><th>Status</th><th>Reason</th></tr></thead><tbody>{$changeRows}</tbody></table>

    <h2>Journey tasks (first 20)</h2>
    <table><thead><tr><th>Week</th><th>Task</th><th>Type</th><th>Status</th></tr></thead><tbody>{$taskRows}</tbody></table>

    <div class='note'><strong>Note:</strong> This report was generated from EduPath AI learner state. Scores and plan changes are evidence used by the adaptive agent to recommend (not force) roadmap updates.</div>
    <a class='print' href='javascript:window.print()'>Print / Save as PDF</a>
  </div>
</body>
</html>";
}
