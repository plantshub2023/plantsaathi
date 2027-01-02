<?php
header('Content-Type: application/json');

require_once __DIR__ . '/../../secrets.php';
$api_key = $OPENWEATHER_KEY;

$endpoint = $_GET['endpoint'] ?? 'weather';
$lat      = $_GET['lat']      ?? '';
$lon      = $_GET['lon']      ?? '';
$q        = trim($_GET['q']   ?? '');

if (!in_array($endpoint, ['weather', 'forecast'], true)) {
  http_response_code(400);
  echo json_encode(['error' => 'Invalid endpoint']);
  exit;
}

if (is_numeric($lat) && is_numeric($lon)) {
  $query = "lat={$lat}&lon={$lon}";
} elseif ($q !== '') {
  $query = 'q=' . rawurlencode($q);
} else {
  http_response_code(400);
  echo json_encode(['error' => 'Missing or invalid lat/lon or q']);
  exit;
}

$url = "https://api.openweathermap.org/data/2.5/{$endpoint}?{$query}&appid={$api_key}&units=metric";
$response = @file_get_contents($url);

if ($response === false) {
  http_response_code(502);
  echo json_encode(['error' => 'Upstream fetch failed']);
  exit;
}

echo $response;
