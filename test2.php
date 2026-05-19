<?php
require_once 'backend/vendor/autoload.php';
$app = require_once 'backend/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Http\Kernel::class);

$request = Illuminate\Http\Request::create('/api/rooms', 'GET');
$response = $kernel->handle($request);
$kernel->terminate($request, $response);

echo $response->getContent();
?>