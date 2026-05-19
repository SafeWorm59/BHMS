<?php
$cookieFile = tempnam(sys_get_temp_dir(), 'bhms_cookie');

// 1. Get CSRF cookie
$ch = curl_init('http://localhost:8000/sanctum/csrf-cookie');
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_HEADER, true);
curl_setopt($ch, CURLOPT_COOKIEJAR, $cookieFile);
curl_setopt($ch, CURLOPT_COOKIEFILE, $cookieFile);
$response = curl_exec($ch);
$httpcode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

echo "=== 1. CSRF Cookie ===\n";
echo "HTTP: " . $httpcode . "\n";
preg_match_all('/Set-Cookie: ([^;]+)/', $response, $cookies);
foreach ($cookies[1] as $c) echo "Cookie: " . $c . "\n";

preg_match('/XSRF-TOKEN=([^;]+)/', $response, $matches);
$xsrfToken = isset($matches[1]) ? urldecode($matches[1]) : null;
echo "XSRF Token: " . ($xsrfToken ? "found" : "NOT FOUND") . "\n\n";

// 2. Login
$ch2 = curl_init('http://localhost:8000/api/login');
curl_setopt($ch2, CURLOPT_POST, true);
curl_setopt($ch2, CURLOPT_POSTFIELDS, json_encode(['email'=>'jane@bhms.app','password'=>'password']));
curl_setopt($ch2, CURLOPT_HTTPHEADER, [
    'Content-Type: application/json',
    'Accept: application/json',
    'X-XSRF-TOKEN: ' . $xsrfToken
]);
curl_setopt($ch2, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch2, CURLOPT_HEADER, true);
curl_setopt($ch2, CURLOPT_COOKIEJAR, $cookieFile);
curl_setopt($ch2, CURLOPT_COOKIEFILE, $cookieFile);
$response2 = curl_exec($ch2);
$httpcode2 = curl_getinfo($ch2, CURLINFO_HTTP_CODE);
curl_close($ch2);

echo "=== 2. Login ===\n";
echo "HTTP: " . $httpcode2 . "\n";
preg_match_all('/Set-Cookie: ([^;]+)/', $response2, $cookies2);
foreach ($cookies2[1] as $c) echo "Cookie: " . $c . "\n";
echo "\n";

// 3. Get user (with Referer to satisfy Sanctum stateful check)
$ch3 = curl_init('http://localhost:8000/api/user');
curl_setopt($ch3, CURLOPT_HTTPHEADER, [
    'Accept: application/json',
    'Referer: http://localhost:8080'
]);
curl_setopt($ch3, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch3, CURLOPT_COOKIEJAR, $cookieFile);
curl_setopt($ch3, CURLOPT_COOKIEFILE, $cookieFile);
$response3 = curl_exec($ch3);
$httpcode3 = curl_getinfo($ch3, CURLINFO_HTTP_CODE);
curl_close($ch3);

echo "=== 3. Get User ===\n";
echo "HTTP: " . $httpcode3 . "\n";
echo "Body: " . $response3 . "\n\n";

// 4. Dashboard stats
$ch4 = curl_init('http://localhost:8000/api/dashboard/stats');
curl_setopt($ch4, CURLOPT_HTTPHEADER, [
    'Accept: application/json',
    'Referer: http://localhost:8080'
]);
curl_setopt($ch4, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch4, CURLOPT_COOKIEJAR, $cookieFile);
curl_setopt($ch4, CURLOPT_COOKIEFILE, $cookieFile);
$response4 = curl_exec($ch4);
$httpcode4 = curl_getinfo($ch4, CURLINFO_HTTP_CODE);
curl_close($ch4);

echo "=== 4. Dashboard Stats ===\n";
echo "HTTP: " . $httpcode4 . "\n";
echo "Body: " . $response4 . "\n\n";

unlink($cookieFile);
