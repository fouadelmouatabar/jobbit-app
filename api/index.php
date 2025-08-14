<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once 'config/database.php';
require_once 'middleware/auth.php';
require_once 'routes/auth.php';
require_once 'routes/jobs.php';
require_once 'routes/applications.php';
require_once 'routes/users.php';
require_once 'routes/conversations.php';
require_once 'routes/bookmarks.php';

// Parse the request URI
$request_uri = $_SERVER['REQUEST_URI'];
$path = parse_url($request_uri, PHP_URL_PATH);
$method = $_SERVER['REQUEST_METHOD'];

// Remove /api prefix if present
$path = preg_replace('#^/api#', '', $path);

// Route the request
try {
    switch (true) {
        // Auth routes
        case preg_match('#^/auth/register$#', $path) && $method === 'POST':
            handleAuthRegister();
            break;
        case preg_match('#^/auth/login$#', $path) && $method === 'POST':
            handleAuthLogin();
            break;
        case preg_match('#^/auth/me$#', $path) && $method === 'GET':
            handleAuthMe();
            break;
            
        // Job routes
        case preg_match('#^/jobs$#', $path) && $method === 'GET':
            handleGetJobs();
            break;
        case preg_match('#^/jobs$#', $path) && $method === 'POST':
            handleCreateJob();
            break;
        case preg_match('#^/jobs/(\d+)$#', $path, $matches) && $method === 'PUT':
            handleUpdateJob($matches[1]);
            break;
        case preg_match('#^/jobs/(\d+)$#', $path, $matches) && $method === 'DELETE':
            handleDeleteJob($matches[1]);
            break;
        case preg_match('#^/employer/jobs$#', $path) && $method === 'GET':
            handleGetEmployerJobs();
            break;
            
        // Application routes
        case preg_match('#^/applications$#', $path) && $method === 'POST':
            handleCreateApplication();
            break;
        case preg_match('#^/applications/user$#', $path) && $method === 'GET':
            handleGetUserApplications();
            break;
        case preg_match('#^/applications/job/(\d+)$#', $path, $matches) && $method === 'GET':
            handleGetJobApplications($matches[1]);
            break;
        case preg_match('#^/applications/(\d+)$#', $path, $matches) && $method === 'PUT':
            handleUpdateApplication($matches[1]);
            break;
        case preg_match('#^/applications/(\d+)$#', $path, $matches) && $method === 'DELETE':
            handleDeleteApplication($matches[1]);
            break;
            
        // User routes
        case preg_match('#^/users/profile$#', $path) && $method === 'PUT':
            handleUpdateUserProfile();
            break;
        case preg_match('#^/users/(\d+)$#', $path, $matches) && $method === 'GET':
            handleGetUser($matches[1]);
            break;
            
        // Conversation routes
        case preg_match('#^/conversations$#', $path) && $method === 'GET':
            handleGetConversations();
            break;
        case preg_match('#^/conversations$#', $path) && $method === 'POST':
            handleCreateConversation();
            break;
        case preg_match('#^/conversations/(\d+)/messages$#', $path, $matches) && $method === 'GET':
            handleGetMessages($matches[1]);
            break;
        case preg_match('#^/conversations/(\d+)/messages$#', $path, $matches) && $method === 'POST':
            handleCreateMessage($matches[1]);
            break;
            
        // Bookmark routes
        case preg_match('#^/bookmarks$#', $path) && $method === 'GET':
            handleGetBookmarks();
            break;
        case preg_match('#^/bookmarks$#', $path) && $method === 'POST':
            handleCreateBookmark();
            break;
        case preg_match('#^/bookmarks/(\d+)$#', $path, $matches) && $method === 'DELETE':
            handleDeleteBookmark($matches[1]);
            break;
            
        default:
            http_response_code(404);
            echo json_encode(['message' => 'Route not found']);
            break;
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['message' => 'Internal server error', 'error' => $e->getMessage()]);
}
?>