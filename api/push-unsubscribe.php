<?php
// Remove a Web Push subscription (user turned reminders off, or the
// browser rotated/expired the subscription). Called by
// src/utils/pushNotifications.js → disablePush().
// Deletes by endpoint — no auth strictly required since the endpoint
// is an unguessable per-device URL, but we accept the token harmlessly.

require_once __DIR__ . '/db.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

function out($code, $payload) { http_response_code($code); echo json_encode($payload); exit; }

try {
  $pdo      = get_db();
  $input    = json_decode(file_get_contents('php://input'), true) ?? [];
  $endpoint = $input['endpoint'] ?? '';
  if ($endpoint) {
    $pdo->prepare('DELETE FROM push_subscriptions WHERE endpoint = ?')->execute([$endpoint]);
  }
  out(200, ['ok' => true]);
} catch (Throwable $e) {
  out(500, ['error' => 'Server error']);
}
