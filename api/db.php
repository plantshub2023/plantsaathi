<?php
// Shared MySQL (PDO) connection for the auth endpoints.
// DB credentials live in secrets.php (outside public_html) — add:
//   $DB_HOST = 'localhost';
//   $DB_NAME = 'uXXXXXXXX_plantsaathi';   // your Hostinger DB name
//   $DB_USER = 'uXXXXXXXX_psuser';        // your Hostinger DB user
//   $DB_PASS = 'your-db-password';

require_once __DIR__ . '/../../secrets.php';

function get_db() {
  global $DB_HOST, $DB_NAME, $DB_USER, $DB_PASS;
  static $pdo = null;
  if ($pdo === null) {
    $pdo = new PDO(
      "mysql:host={$DB_HOST};dbname={$DB_NAME};charset=utf8mb4",
      $DB_USER,
      $DB_PASS,
      [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
      ]
    );
  }
  return $pdo;
}
