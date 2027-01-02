<?php
// PlantSaathi reminder push sender — run by a Hostinger cron job
// (e.g. daily 08:00). For every signed-in user with a push
// subscription, it reads their synced garden (users.data), counts
// reminders that are due today, and sends ONE Web Push notification.
//
// Requirements (one-time setup — see PUSH_SETUP notes):
//   1. composer require minishlink/web-push   (creates api/vendor/)
//   2. VAPID keys in secrets.php:
//        $VAPID_PUBLIC_KEY  = '...';   // same public key as the client
//        $VAPID_PRIVATE_KEY = '...';
//        $VAPID_SUBJECT     = 'mailto:you@plantsaathi.com';
//   3. A cron secret in secrets.php so the URL can't be abused:
//        $CRON_SECRET = 'some-long-random-string';
//   4. Cron command (Hostinger → Advanced → Cron Jobs):
//        php /home/USER/public_html/api/send-reminders.php SECRET
//      (pass the secret as arg 1 for CLI, or hit the URL ?key=SECRET)

require_once __DIR__ . '/db.php';
require_once __DIR__ . '/vendor/autoload.php';

use Minishlink\WebPush\WebPush;
use Minishlink\WebPush\Subscription;

global $VAPID_PUBLIC_KEY, $VAPID_PRIVATE_KEY, $VAPID_SUBJECT, $CRON_SECRET;

// ── Guard: only the cron (with the secret) may run this ───────────
$provided = $argv[1] ?? ($_GET['key'] ?? '');
if (!$CRON_SECRET || !hash_equals($CRON_SECRET, (string)$provided)) {
  http_response_code(403);
  echo "Forbidden";
  exit;
}

// ── Reminder due-logic (mirrors src/utils/reminders.js) ───────────
function days_since($dateKey) {
  if (!$dateKey || !preg_match('/^\d{4}-\d{2}-\d{2}$/', $dateKey)) return PHP_INT_MAX;
  $then  = DateTime::createFromFormat('Y-m-d', $dateKey);
  if (!$then) return PHP_INT_MAX;
  $then->setTime(0, 0, 0);
  $today = new DateTime('today');
  $diff  = (int)$today->diff($then)->format('%r%a');  // signed days
  return -$diff; // positive = days in the past
}

function is_due($r) {
  if (empty($r['enabled'])) return false;
  if (empty($r['lastCompleted'])) return true;
  return days_since($r['lastCompleted']) >= (int)($r['frequencyDays'] ?? 0);
}

// ── Collect subscriptions + their owners' plant data ──────────────
$pdo  = get_db();
$rows = $pdo->query(
  'SELECT ps.endpoint, ps.p256dh, ps.auth, u.data
   FROM push_subscriptions ps
   JOIN users u ON u.id = ps.user_id
   WHERE u.data IS NOT NULL'
)->fetchAll();

$webPush = new WebPush([
  'VAPID' => [
    'subject'    => $VAPID_SUBJECT ?: 'mailto:admin@plantsaathi.com',
    'publicKey'  => $VAPID_PUBLIC_KEY,
    'privateKey' => $VAPID_PRIVATE_KEY,
  ],
]);

$sent = 0;
foreach ($rows as $row) {
  // users.data is { "plants": "<json string>", ... } — double-decode.
  $blob   = json_decode($row['data'], true);
  $plants = json_decode($blob['plants'] ?? '[]', true);
  if (!is_array($plants)) continue;

  // Count due reminders + collect a couple of plant names for the body.
  $dueCount = 0;
  $dueNames = [];
  foreach ($plants as $p) {
    $reminders = $p['reminders'] ?? [];
    $plantDue  = false;
    foreach ($reminders as $r) {
      if (is_due($r)) { $dueCount++; $plantDue = true; }
    }
    if ($plantDue && count($dueNames) < 3) $dueNames[] = $p['name'] ?? 'a plant';
  }
  if ($dueCount === 0) continue;  // nothing to nag about

  $body = $dueCount === 1
    ? "{$dueNames[0]} needs care today"
    : implode(', ', $dueNames) . ($dueCount > count($dueNames) ? ' and more need care today' : ' need care today');

  $sub = Subscription::create([
    'endpoint'  => $row['endpoint'],
    'publicKey' => $row['p256dh'],
    'authToken' => $row['auth'],
  ]);

  $webPush->queueNotification($sub, json_encode([
    'title' => 'PlantSaathi 🌱',
    'body'  => $body,
    'url'   => '/garden',
    'tag'   => 'plantsaathi-daily',
  ]));
  $sent++;
}

// ── Flush + clean up dead subscriptions ───────────────────────────
$ok = 0; $removed = 0;
foreach ($webPush->flush() as $report) {
  if ($report->isSuccess()) {
    $ok++;
  } elseif ($report->isSubscriptionExpired()) {
    // 404/410 — the browser dropped this subscription. Remove it.
    $pdo->prepare('DELETE FROM push_subscriptions WHERE endpoint = ?')
        ->execute([$report->getEndpoint()]);
    $removed++;
  }
}

echo "queued={$sent} delivered={$ok} pruned={$removed}\n";
