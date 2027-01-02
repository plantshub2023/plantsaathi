<?php
// PlantSaathi auth + cloud-sync endpoint.
// Actions (via ?action=): register, login, pull, sync, logout
//
// Security: passwords hashed with password_hash(); all queries are
// prepared statements; sessions are random 64-char bearer tokens sent
// as `Authorization: Bearer <token>`. HTTPS only (Hostinger serves
// the whole site over TLS).

require_once __DIR__ . '/db.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
  http_response_code(204);
  exit;
}

function out($code, $payload) {
  http_response_code($code);
  echo json_encode($payload);
  exit;
}

function bearer_token() {
  $h = $_SERVER['HTTP_AUTHORIZATION'] ?? ($_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '');
  if (preg_match('/Bearer\s+(\S+)/', $h, $m)) return $m[1];
  return null;
}

function user_from_token($pdo) {
  $token = bearer_token();
  if (!$token) out(401, ['error' => 'Not signed in']);
  $stmt = $pdo->prepare('SELECT id, email, data FROM users WHERE token = ? LIMIT 1');
  $stmt->execute([$token]);
  $u = $stmt->fetch();
  if (!$u) out(401, ['error' => 'Session expired — sign in again']);
  return $u;
}

$action = $_GET['action'] ?? '';
$input  = json_decode(file_get_contents('php://input'), true) ?? [];

try {
  $pdo = get_db();

  // ── Register ──────────────────────────────────────────────────
  if ($action === 'register') {
    $email = strtolower(trim($input['email'] ?? ''));
    $pass  = (string)($input['password'] ?? '');
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) out(400, ['error' => 'Enter a valid email']);
    if (strlen($pass) < 6) out(400, ['error' => 'Password must be at least 6 characters']);

    $stmt = $pdo->prepare('SELECT id FROM users WHERE email = ? LIMIT 1');
    $stmt->execute([$email]);
    if ($stmt->fetch()) out(409, ['error' => 'This email is already registered — try signing in']);

    $hash  = password_hash($pass, PASSWORD_DEFAULT);
    $token = bin2hex(random_bytes(32));
    $stmt  = $pdo->prepare('INSERT INTO users (email, password_hash, token) VALUES (?, ?, ?)');
    $stmt->execute([$email, $hash, $token]);
    out(200, ['token' => $token, 'email' => $email, 'data' => null]);
  }

  // ── Login ─────────────────────────────────────────────────────
  if ($action === 'login') {
    $email = strtolower(trim($input['email'] ?? ''));
    $pass  = (string)($input['password'] ?? '');
    $stmt  = $pdo->prepare('SELECT id, password_hash, data FROM users WHERE email = ? LIMIT 1');
    $stmt->execute([$email]);
    $u = $stmt->fetch();
    if (!$u || !password_verify($pass, $u['password_hash'])) {
      out(401, ['error' => 'Wrong email or password']);
    }
    $token = bin2hex(random_bytes(32));
    $pdo->prepare('UPDATE users SET token = ? WHERE id = ?')->execute([$token, $u['id']]);
    out(200, [
      'token' => $token,
      'email' => $email,
      'data'  => $u['data'] ? json_decode($u['data'], true) : null,
    ]);
  }

  // ── Pull (fetch the server's copy of the garden) ──────────────
  if ($action === 'pull') {
    $u = user_from_token($pdo);
    out(200, ['data' => $u['data'] ? json_decode($u['data'], true) : null]);
  }

  // ── Sync (push the client's garden up) ────────────────────────
  if ($action === 'sync') {
    $u    = user_from_token($pdo);
    $data = $input['data'] ?? null;
    $pdo->prepare('UPDATE users SET data = ? WHERE id = ?')
        ->execute([$data === null ? null : json_encode($data), $u['id']]);
    out(200, ['ok' => true]);
  }

  // ── Logout (invalidate the token) ─────────────────────────────
  if ($action === 'logout') {
    $token = bearer_token();
    if ($token) $pdo->prepare('UPDATE users SET token = NULL WHERE token = ?')->execute([$token]);
    out(200, ['ok' => true]);
  }

  out(400, ['error' => 'Unknown action']);

} catch (Throwable $e) {
  // Don't leak DB internals to the client.
  out(500, ['error' => 'Server error — please try again']);
}
