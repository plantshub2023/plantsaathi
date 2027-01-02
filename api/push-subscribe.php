<?php
// Store a Web Push subscription against the signed-in user.
// Called by src/utils/pushNotifications.js → enablePush().
// Requires Authorization: Bearer <token>.

require_once __DIR__ . '/db.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

function out($code, $payload) { http_response_code($code); echo json_encode($payload); exit; }

function bearer_token() {
  $h = $_SERVER['HTTP_AUTHORIZATION'] ?? ($_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '');
  if (preg_match('/Bearer\s+(\S+)/', $h, $m)) return $m[1];
  return null;
}

try {
  $pdo   = get_db();
  $token = bearer_token();
  if (!$token) out(401, ['error' => 'Sign in to enable notifications']);

  $stmt = $pdo->prepare('SELECT id FROM users WHERE token = ? LIMIT 1');
  $stmt->execute([$token]);
  $u = $stmt->fetch();
  if (!$u) out(401, ['error' => 'Session expired — sign in again']);

  $input    = json_decode(file_get_contents('php://input'), true) ?? [];
  $sub      = $input['subscription'] ?? [];
  $endpoint = $sub['endpoint']        ?? '';
  $p256dh   = $sub['keys']['p256dh']  ?? '';
  $auth     = $sub['keys']['auth']    ?? '';
  if (!$endpoint || !$p256dh || !$auth) out(400, ['error' => 'Invalid subscription']);

  // Upsert by endpoint — re-subscribing or moving the device to a new
  // account just updates the row.
  $stmt = $pdo->prepare(
    'INSERT INTO push_subscriptions (user_id, endpoint, p256dh, auth)
     VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE user_id = VALUES(user_id),
                             p256dh  = VALUES(p256dh),
                             auth    = VALUES(auth)'
  );
  $stmt->execute([$u['id'], $endpoint, $p256dh, $auth]);

  out(200, ['ok' => true]);
} catch (Throwable $e) {
  out(500, ['error' => 'Server error']);
}
