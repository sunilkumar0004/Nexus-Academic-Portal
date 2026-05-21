<?php
$key = "AIzaSyCFJUJqQmddusd65GP_t2340CXi4lz4R7Y";
$ch = curl_init("https://generativelanguage.googleapis.com/v1beta/models?key=$key");
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
$response = curl_exec($ch);
echo $response;
