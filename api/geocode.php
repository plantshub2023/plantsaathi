<?php
header('Content-Type: application/json');

require_once __DIR__ . '/../../secrets.php';
$api_key = $GOOGLE_MAPS_KEY;

$lat = $_GET['lat'] ?? '';
$lon = $_GET['lon'] ?? '';

if (!is_numeric($lat) || !is_numeric($lon)) {
  http_response_code(400);
  echo json_encode(['error' => 'Missing or invalid lat/lon']);
  exit;
}

$url = "https://maps.googleapis.com/maps/api/geocode/json?latlng={$lat},{$lon}&key={$api_key}&language=en&region=in";
$response = @file_get_contents($url);

if ($response === false) {
  http_response_code(502);
  echo json_encode(['error' => 'Upstream fetch failed']);
  exit;
}

echo $response;