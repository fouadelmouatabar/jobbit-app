<?php
// Log all incoming requests to debug the signup issue
error_reporting(E_ALL);
ini_set('display_errors', 1);

// Log file to track requests
$logFile = 'debug_requests.log';

// Get raw request data
$method = $_SERVER['REQUEST_METHOD'];
$uri = $_SERVER['REQUEST_URI'];
$headers = getallheaders();
$body = file_get_contents('php://input');

// Log the request
$timestamp = date('Y-m-d H:i:s');
$logEntry = "=== REQUEST $timestamp ===\n";
$logEntry .= "Method: $method\n";
$logEntry .= "URI: $uri\n";
$logEntry .= "Headers: " . json_encode($headers, JSON_PRETTY_PRINT) . "\n";
$logEntry .= "Body: " . $body . "\n";
$logEntry .= "Body Length: " . strlen($body) . "\n";
$logEntry .= "\n";

file_put_contents($logFile, $logEntry, FILE_APPEND | LOCK_EX);

// Set CORS headers
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($method === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Only handle signup requests
if ($uri === '/api/auth/register' && $method === 'POST') {
    try {
        // Debug: Show what we received
        $debugInfo = [
            'received_body' => $body,
            'body_length' => strlen($body),
            'content_type' => $headers['Content-Type'] ?? 'none',
            'json_decoded' => json_decode($body, true),
            'json_error' => json_last_error_msg()
        ];
        
        // Log debug info
        file_put_contents($logFile, "DEBUG INFO: " . json_encode($debugInfo, JSON_PRETTY_PRINT) . "\n\n", FILE_APPEND | LOCK_EX);
        
        // Try to process the request
        if (empty($body)) {
            http_response_code(400);
            echo json_encode(['error' => 'Empty request body', 'debug' => $debugInfo]);
            exit();
        }
        
        $input = json_decode($body, true);
        if (json_last_error() !== JSON_ERROR_NONE) {
            http_response_code(400);
            echo json_encode(['error' => 'Invalid JSON: ' . json_last_error_msg(), 'debug' => $debugInfo]);
            exit();
        }
        
        // Test database connection
        if (!file_exists('api/config/database.php')) {
            http_response_code(500);
            echo json_encode(['error' => 'Database config missing', 'debug' => $debugInfo]);
            exit();
        }
        
        require_once 'api/config/database.php';
        
        try {
            $database = Database::getInstance();
            $db = $database->getConnection();
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['error' => 'Database connection failed: ' . $e->getMessage(), 'debug' => $debugInfo]);
            exit();
        }
        
        // Check required fields
        $required = ['email', 'password', 'firstName', 'lastName', 'role'];
        foreach ($required as $field) {
            if (empty($input[$field])) {
                http_response_code(400);
                echo json_encode(['error' => "Missing required field: $field", 'debug' => $debugInfo, 'received' => $input]);
                exit();
            }
        }
        
        // Success response for debugging
        http_response_code(200);
        echo json_encode([
            'status' => 'debug_success',
            'message' => 'Request received and processed successfully',
            'received_data' => $input,
            'debug' => $debugInfo
        ]);
        
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Exception: ' . $e->getMessage(), 'trace' => $e->getTraceAsString()]);
    }
} else {
    // Not a signup request
    http_response_code(404);
    echo json_encode(['error' => 'Not found', 'method' => $method, 'uri' => $uri]);
}
?>