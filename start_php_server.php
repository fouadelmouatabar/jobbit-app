<?php
// Simple PHP built-in server router for Jobbit API with debugging
error_reporting(E_ALL);
ini_set('display_errors', 1);

$uri = $_SERVER['REQUEST_URI'];
$method = $_SERVER['REQUEST_METHOD'];

// Debug route - intercept signup requests for debugging
if ($uri === '/api/auth/register' && file_exists('debug-raw-request.php')) {
    require_once 'debug-raw-request.php';
    return true;
}

// Handle static files
if (preg_match('/\.(?:png|jpg|jpeg|gif|css|js|ico|svg)$/', $uri)) {
    return false; // Serve the requested file as-is
}

// Handle API routes
if (strpos($uri, '/api/') === 0) {
    // Include the API index file
    $_SERVER['REQUEST_URI'] = $uri;
    require_once __DIR__ . '/api/index.php';
    return true;
}

// Handle root and other routes - serve index.html
if ($uri === '/' || !file_exists(__DIR__ . $uri)) {
    require_once __DIR__ . '/index.html';
    return true;
}

// Let the server handle other files
return false;
?>