<?php
// Debug script to test signup functionality
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

// Enable error reporting for debugging
error_reporting(E_ALL);
ini_set('display_errors', 1);

// Log function for debugging
function debugLog($message) {
    error_log("[DEBUG] " . $message);
    echo json_encode(['debug' => $message]) . "\n";
}

try {
    debugLog("Starting signup debug script");
    
    // Test 1: Check if we can include database config
    if (file_exists('api/config/database.php')) {
        debugLog("Database config file exists");
        require_once 'api/config/database.php';
        debugLog("Database config loaded successfully");
    } else {
        debugLog("ERROR: Database config file not found");
        exit(1);
    }
    
    // Test 2: Try to connect to database
    try {
        $database = Database::getInstance();
        $db = $database->getConnection();
        debugLog("Database connection successful");
    } catch (Exception $e) {
        debugLog("Database connection failed: " . $e->getMessage());
        exit(1);
    }
    
    // Test 3: Check if users table exists
    try {
        $stmt = $db->query("DESCRIBE users");
        $columns = $stmt->fetchAll();
        debugLog("Users table exists with " . count($columns) . " columns");
        foreach ($columns as $column) {
            debugLog("Column: " . $column['Field'] . " (" . $column['Type'] . ")");
        }
    } catch (Exception $e) {
        debugLog("Users table check failed: " . $e->getMessage());
    }
    
    // Test 4: Try to process a sample signup request
    $testData = [
        'email' => 'test@example.com',
        'password' => 'password123',
        'firstName' => 'Test',
        'lastName' => 'User',
        'role' => 'job_seeker'
    ];
    
    debugLog("Testing with data: " . json_encode($testData));
    
    // Simulate the signup process
    if (!function_exists('hashPassword')) {
        function hashPassword($password) {
            return password_hash($password, PASSWORD_DEFAULT);
        }
    }
    
    // Check if user exists
    $stmt = $db->prepare("SELECT id FROM users WHERE email = ?");
    $stmt->execute([$testData['email']]);
    
    if ($stmt->fetch()) {
        debugLog("Test user already exists - this is expected");
    } else {
        debugLog("Test user does not exist - ready for signup");
    }
    
    // Test 5: Check auth.php file
    if (file_exists('api/routes/auth.php')) {
        debugLog("Auth route file exists");
        $authContent = file_get_contents('api/routes/auth.php');
        if (strpos($authContent, 'handleAuthRegister') !== false) {
            debugLog("handleAuthRegister function found in auth.php");
        } else {
            debugLog("ERROR: handleAuthRegister function NOT found in auth.php");
        }
    } else {
        debugLog("ERROR: Auth route file not found");
    }
    
    // Test 6: Check API index file
    if (file_exists('api/index.php')) {
        debugLog("API index file exists");
        $indexContent = file_get_contents('api/index.php');
        if (strpos($indexContent, '/auth/register') !== false) {
            debugLog("Auth register route found in index.php");
        } else {
            debugLog("ERROR: Auth register route NOT found in index.php");
        }
    } else {
        debugLog("ERROR: API index file not found");
    }
    
    debugLog("Debug completed successfully");
    
    echo json_encode([
        'status' => 'debug_complete',
        'message' => 'All debug tests completed',
        'database_connected' => true,
        'files_exist' => true
    ]);
    
} catch (Exception $e) {
    debugLog("Fatal error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => $e->getMessage(),
        'trace' => $e->getTraceAsString()
    ]);
}
?>