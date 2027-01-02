<?php
require_once __DIR__ . '/../../secrets.php';

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
  exit(0);
}

$body = file_get_contents('php://input');
$data = json_decode($body, true);

if (!$data) {
  http_response_code(400);
  echo json_encode(['error' => 'Invalid request body']);
  exit;
}

// Gemini takes the model in the URL, not the body. Pull it out.
$model = $data['model'] ?? 'gemini-2.5-flash';
unset($data['model']);

$url = "https://generativelanguage.googleapis.com/v1beta/models/{$model}:generateContent?key=" . $GEMINI_KEY;

$ch = curl_init($url);
curl_setopt_array($ch, [
  CURLOPT_RETURNTRANSFER => true,
  CURLOPT_POST          => true,
  CURLOPT_POSTFIELDS    => json_encode($data),
  CURLOPT_HTTPHEADER    => ['Content-Type: application/json'],
  CURLOPT_TIMEOUT       => 60,
]);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$error    = curl_error($ch);
curl_close($ch);

if ($error) {
  http_response_code(500);
  echo json_encode(['error' => 'Proxy error: ' . $error]);
  exit;
}

http_response_code($httpCode);
echo $response;