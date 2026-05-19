<?php
// First login to get cookie
$ch = curl_init('http://localhost:8000/api/login');
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode(['email'=>'jane@bhms.app','password'=>'password']));
curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json', 'Accept: application/json']);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_HEADER, true);
curl_setopt($ch, CURLOPT_COOKIEJAR, 'cookies.txt');
curl_setopt($ch, CURLOPT_COOKIEFILE, 'cookies.txt');
$response = curl_exec($ch);
curl_close($ch);

// Now get user
$ch2 = curl_init('http://localhost:8000/api/user');
curl_setopt($ch2, CURLOPT_HTTPHEADER, ['Accept: application/json']);
curl_setopt($ch2, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch2, CURLOPT_COOKIEJAR, 'cookies.txt');
curl_setopt($ch2, CURLOPT_COOKIEFILE, 'cookies.txt');
$response2 = curl_exec($ch2);
$httpcode2 = curl_getinfo($ch2, CURLINFO_HTTP_CODE);
curl_close($ch2);

echo "HTTP: " . $httpcode2 . "\n";
echo $response2 . "\n";

// Test dashboard stats
$ch3 = curl_init('http://localhost:8000/api/dashboard/stats');
curl_setopt($ch3, CURLOPT_HTTPHEADER, ['Accept: application/json']);
curl_setopt($ch3, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch3, CURLOPT_COOKIEJAR, 'cookies.txt');
curl_setopt($ch3, CURLOPT_COOKIEFILE, 'cookies.txt');
$response3 = curl_exec($ch3);
$httpcode3 = curl_getinfo($ch3, CURLINFO_HTTP_CODE);
curl_close($ch3);

echo "\nDashboard Stats HTTP: " . $httpcode3 . "\n";
echo $response3 . "\n";
