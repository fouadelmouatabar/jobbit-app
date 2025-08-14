<?php
// Direct test of signup functionality to debug the issue
error_reporting(E_ALL);
ini_set('display_errors', 1);
header('Content-Type: text/html; charset=utf-8');
echo "<h2>Direct Signup Test</h2>";

// Test 1: Check if all files exist
echo "<h3>File Check</h3>";
$files = [
    'api/config/database.php',
    'api/middleware/auth.php', 
    'api/routes/auth.php',
    'api/index.php'
];

foreach($files as $file) {
    if (file_exists($file)) {
        echo "<p style='color:green'>✓ $file exists</p>";
    } else {
        echo "<p style='color:red'>✗ $file missing</p>";
    }
}

// Test 2: Test database connection
echo "<h3>Database Connection</h3>";
try {
    require_once 'api/config/database.php';
    $database = Database::getInstance();
    $db = $database->getConnection();
    echo "<p style='color:green'>✓ Database connected</p>";
    
    // Check if users table exists
    $stmt = $db->query("SHOW TABLES LIKE 'users'");
    if ($stmt->rowCount() > 0) {
        echo "<p style='color:green'>✓ Users table exists</p>";
    } else {
        echo "<p style='color:red'>✗ Users table missing - run setup_database.sql</p>";
    }
} catch (Exception $e) {
    echo "<p style='color:red'>✗ Database error: " . $e->getMessage() . "</p>";
}

// Test 3: Test auth functions
echo "<h3>Auth Functions</h3>";
try {
    require_once 'api/middleware/auth.php';
    if (function_exists('hashPassword')) {
        echo "<p style='color:green'>✓ hashPassword function exists</p>";
        $testHash = hashPassword('test123');
        echo "<p style='color:green'>✓ Password hashing works</p>";
    } else {
        echo "<p style='color:red'>✗ hashPassword function missing</p>";
    }
} catch (Exception $e) {
    echo "<p style='color:red'>✗ Auth functions error: " . $e->getMessage() . "</p>";
}

// Test 4: Test signup directly
echo "<h3>Direct Signup Test</h3>";
if (isset($_POST['test_signup'])) {
    try {
        // Simulate the signup request
        $_SERVER['REQUEST_METHOD'] = 'POST';
        $_SERVER['REQUEST_URI'] = '/api/auth/register';
        
        $testData = [
            'email' => 'direct-test@example.com',
            'password' => 'password123',
            'firstName' => 'Direct',
            'lastName' => 'Test',
            'role' => 'job_seeker'
        ];
        
        // Create fake input stream
        file_put_contents('php://memory', json_encode($testData));
        
        // Capture output
        ob_start();
        
        require_once 'api/routes/auth.php';
        handleAuthRegister();
        
        $result = ob_get_contents();
        ob_end_clean();
        
        echo "<p><strong>Signup Result:</strong></p>";
        echo "<pre style='background:#f0f0f0; padding:10px;'>";
        echo htmlspecialchars($result);
        echo "</pre>";
        
    } catch (Exception $e) {
        echo "<p style='color:red'>Signup test failed: " . $e->getMessage() . "</p>";
        echo "<pre>" . $e->getTraceAsString() . "</pre>";
    }
}

// Test 5: Test what the API returns
echo "<h3>API Response Test</h3>";
echo "<p>Testing what your frontend actually gets:</p>";

echo "<script>
async function testAPI() {
    try {
        const response = await fetch('/api/auth/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email: 'frontend-test@example.com',
                password: 'password123',
                firstName: 'Frontend',
                lastName: 'Test',
                role: 'job_seeker'
            })
        });
        
        const responseText = await response.text();
        console.log('Raw response:', responseText);
        
        document.getElementById('api-result').innerHTML = 
            '<strong>Status:</strong> ' + response.status + '<br>' +
            '<strong>Headers:</strong> ' + JSON.stringify([...response.headers.entries()]) + '<br>' +
            '<strong>Body:</strong><pre>' + responseText + '</pre>';
            
        if (responseText) {
            try {
                const json = JSON.parse(responseText);
                document.getElementById('api-result').innerHTML += '<p style=\"color:green\">✓ Valid JSON response</p>';
            } catch (e) {
                document.getElementById('api-result').innerHTML += '<p style=\"color:red\">✗ Invalid JSON: ' + e.message + '</p>';
            }
        } else {
            document.getElementById('api-result').innerHTML += '<p style=\"color:red\">✗ Empty response body</p>';
        }
    } catch (error) {
        document.getElementById('api-result').innerHTML = '<p style=\"color:red\">Fetch error: ' + error.message + '</p>';
    }
}
</script>";

echo "<button onclick='testAPI()'>Test Frontend API Call</button>";
echo "<div id='api-result' style='margin-top:10px; padding:10px; border:1px solid #ccc;'></div>";

// Test form
echo "<h3>Manual Test Form</h3>";
echo "<form method='POST'>";
echo "<input type='hidden' name='test_signup' value='1'>";
echo "<button type='submit'>Test Signup Function Directly</button>";
echo "</form>";

echo "<h3>Instructions</h3>";
echo "<ol>";
echo "<li>First check that all files exist and database is connected</li>";
echo "<li>Click 'Test Frontend API Call' to see what the JavaScript gets</li>";
echo "<li>Use 'Test Signup Function Directly' to test the PHP function</li>";
echo "<li>Compare the results to identify the issue</li>";
echo "</ol>";
?>