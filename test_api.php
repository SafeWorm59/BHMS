<?php
// Test the API endpoints
header('Content-Type: application/json');

require_once 'backend/vendor/autoload.php';
$app = require_once 'backend/bootstrap/app.php';

$kernel = $app->make(Illuminate\Contracts\Http\Kernel::class);

$request = Illuminate\Http\Request::capture();

$response = $kernel->handle(
    $request = Illuminate\Http\Request::create('/api/rooms', 'GET')
);

$kernel->terminate($request, $response);

echo $response->getContent();
?>