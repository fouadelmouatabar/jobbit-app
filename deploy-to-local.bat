@echo off
echo ============================================
echo   Jobbit Local Deployment Script
echo ============================================
echo.

set LOCAL_PATH=C:\xampp\htdocs\Jobbit
echo Target directory: %LOCAL_PATH%
echo.

if not exist "%LOCAL_PATH%" (
    echo Error: Directory %LOCAL_PATH% does not exist!
    echo Please make sure you have copied the project files there first.
    pause
    exit /b 1
)

echo Applying configuration fixes...

REM Fix database configuration for MySQL
echo Configuring database for MySQL...
(
echo ^<?php
echo class Database {
echo     private static $instance = null;
echo     private $connection;
echo     
echo     private $host = 'localhost';
echo     private $database = 'jobbit';
echo     private $username = 'root';
echo     private $password = '';
echo     
echo     // Use MySQL database for XAMPP
echo     private $useSQLite = false;
echo     
echo     private function __construct^(^) {
echo         try {
echo             if ^($this-^>useSQLite^) {
echo                 // Using SQLite for demonstration
echo                 $this-^>connection = new PDO^(
echo                     'sqlite::memory:',
echo                     null,
echo                     null,
echo                     [
echo                         PDO::ATTR_ERRMODE =^> PDO::ERRMODE_EXCEPTION,
echo                         PDO::ATTR_DEFAULT_FETCH_MODE =^> PDO::FETCH_ASSOC
echo                     ]
echo                 ^);
echo                 $this-^>initializeSQLiteSchema^(^);
echo             } else {
echo                 $this-^>connection = new PDO^(
echo                     "mysql:host={$this-^>host};dbname={$this-^>database};charset=utf8mb4",
echo                     $this-^>username,
echo                     $this-^>password,
echo                     [
echo                         PDO::ATTR_ERRMODE =^> PDO::ERRMODE_EXCEPTION,
echo                         PDO::ATTR_DEFAULT_FETCH_MODE =^> PDO::FETCH_ASSOC,
echo                         PDO::ATTR_EMULATE_PREPARES =^> false
echo                     ]
echo                 ^);
echo             }
echo         } catch ^(PDOException $e^) {
echo             throw new Exception^("Database connection failed: " . $e-^>getMessage^(^)^);
echo         }
echo     }
) > "%LOCAL_PATH%\api\config\database.php.new"

REM Continue with the rest of the Database class
(
echo     
echo     private function initializeSQLiteSchema^(^) {
echo         // SQLite schema code here - not used when useSQLite = false
echo     }
echo     
echo     public static function getInstance^(^) {
echo         if ^(self::$instance === null^) {
echo             self::$instance = new self^(^);
echo         }
echo         return self::$instance;
echo     }
echo     
echo     public function getConnection^(^) {
echo         return $this-^>connection;
echo     }
echo }
echo 
echo // Global database instance
echo $database = Database::getInstance^(^);
echo $db = $database-^>getConnection^(^);
echo ?^>
) >> "%LOCAL_PATH%\api\config\database.php.new"

move "%LOCAL_PATH%\api\config\database.php.new" "%LOCAL_PATH%\api\config\database.php"

echo Database configuration updated!

REM Add missing password functions to auth middleware
echo Adding missing functions to auth middleware...
(
echo.
echo // Add missing functions if not exist
echo if ^(!function_exists^('hashPassword'^)^) {
echo     function hashPassword^($password^) {
echo         return password_hash^($password, PASSWORD_DEFAULT^);
echo     }
echo }
echo.
echo if ^(!function_exists^('verifyPassword'^)^) {
echo     function verifyPassword^($password, $hash^) {
echo         return password_verify^($password, $hash^);
echo     }
echo }
) >> "%LOCAL_PATH%\api\middleware\auth.php"

echo Password functions added!

REM Create signup debug script
echo Creating signup debug script...
(
echo ^<?php
echo // Debug signup functionality
echo error_reporting^(E_ALL^);
echo ini_set^('display_errors', 1^);
echo header^('Content-Type: text/html'^);
echo header^('Access-Control-Allow-Origin: *'^);
echo echo "^<h2^>Jobbit Signup Debug Test^</h2^>";
echo 
echo try {
echo     require_once 'api/config/database.php';
echo     echo "^<p style='color:green'^>✓ Database config loaded^</p^>";
echo     
echo     $database = Database::getInstance^(^);
echo     $db = $database-^>getConnection^(^);
echo     echo "^<p style='color:green'^>✓ Database connected^</p^>";
echo     
echo     // Check if users table exists
echo     $stmt = $db-^>query^("SHOW TABLES LIKE 'users'"^);
echo     if ^($stmt-^>rowCount^(^) ^> 0^) {
echo         echo "^<p style='color:green'^>✓ Users table exists^</p^>";
echo     } else {
echo         echo "^<p style='color:red'^>✗ Users table missing^</p^>";
echo         echo "^<p^>Run this SQL in phpMyAdmin:^</p^>";
echo         echo "^<textarea rows='10' cols='80'^>";
echo         echo file_get_contents^('setup_database.sql'^);
echo         echo "^</textarea^>";
echo     }
echo     
echo     // Test signup endpoint
echo     echo "^<h3^>Testing Signup Endpoint^</h3^>";
echo     echo "^<p^>URL: http://localhost:8080/api/auth/register^</p^>";
echo     
echo     // Create test form
echo     echo "^<form method='POST' action='test-signup.php'^>";
echo     echo "Email: ^<input type='email' name='email' value='test@example.com'^>^<br^>^<br^>";
echo     echo "Password: ^<input type='password' name='password' value='password123'^>^<br^>^<br^>";
echo     echo "First Name: ^<input type='text' name='firstName' value='Test'^>^<br^>^<br^>";
echo     echo "Last Name: ^<input type='text' name='lastName' value='User'^>^<br^>^<br^>";
echo     echo "Role: ^<select name='role'^>^<option value='job_seeker'^>Job Seeker^</option^>^<option value='employer'^>Employer^</option^>^</select^>^<br^>^<br^>";
echo     echo "^<input type='submit' value='Test Signup'^>";
echo     echo "^</form^>";
echo     
echo } catch ^(Exception $e^) {
echo     echo "^<p style='color:red'^>Error: " . $e-^>getMessage^(^) . "^</p^>";
echo }
echo ?^>
) > "%LOCAL_PATH%\debug-signup.php"

REM Create signup test processor
echo Creating signup test processor...
(
echo ^<?php
echo header^('Content-Type: application/json'^);
echo header^('Access-Control-Allow-Origin: *'^);
echo error_reporting^(E_ALL^);
echo ini_set^('display_errors', 1^);
echo 
echo if ^($_SERVER['REQUEST_METHOD'] === 'POST'^) {
echo     try {
echo         require_once 'api/config/database.php';
echo         require_once 'api/middleware/auth.php';
echo         
echo         $data = [
echo             'email' =^> $_POST['email'],
echo             'password' =^> $_POST['password'],
echo             'firstName' =^> $_POST['firstName'],
echo             'lastName' =^> $_POST['lastName'],
echo             'role' =^> $_POST['role']
echo         ];
echo         
echo         // Simulate API call
echo         $jsonData = json_encode^($data^);
echo         file_put_contents^('php://input', $jsonData^);
echo         
echo         include 'api/routes/auth.php';
echo         handleAuthRegister^(^);
echo         
echo     } catch ^(Exception $e^) {
echo         http_response_code^(500^);
echo         echo json_encode^(['error' =^> $e-^>getMessage^(^)]^);
echo     }
echo } else {
echo     echo json_encode^(['message' =^> 'POST required']^);
echo }
echo ?^>
) > "%LOCAL_PATH%\test-signup.php"

echo Backend test file created!

REM Update start scripts with correct XAMPP paths
echo Creating start scripts...
(
echo @echo off
echo echo Starting PHP Backend Server...
echo echo Access API at: http://localhost:8080
echo echo Press Ctrl+C to stop
echo C:\xampp\php\php.exe -S localhost:8080 start_php_server.php
echo pause
) > "%LOCAL_PATH%\start-backend.bat"

(
echo @echo off
echo echo Installing dependencies if needed...
echo npm install --force --legacy-peer-deps --silent
echo echo.
echo echo Starting React Frontend...
echo echo Frontend will be available at: http://localhost:5173
echo echo Press Ctrl+C to stop
echo npx vite --host 0.0.0.0
echo pause
) > "%LOCAL_PATH%\start-frontend.bat"

echo Start scripts created!

REM Create comprehensive test script
(
echo @echo off
echo echo Testing Jobbit Backend...
echo echo.
echo echo 1. Opening debug page...
echo start http://localhost:8080/debug-signup.php
echo echo.
echo echo 2. Testing database connection...
echo curl -s "http://localhost:8080/api/jobs" ^| head -5
echo echo.
echo echo 3. Testing signup endpoint...
echo echo Testing signup with curl...
echo curl -X POST http://localhost:8080/api/auth/register ^
echo      -H "Content-Type: application/json" ^
echo      -d "{\"email\":\"test@test.com\",\"password\":\"password123\",\"firstName\":\"Test\",\"lastName\":\"User\",\"role\":\"job_seeker\"}"
echo echo.
echo echo Check the browser window that opened for detailed diagnostics.
echo pause
) > "%LOCAL_PATH%\test-connection.bat"

echo.
echo ============================================
echo   Deployment Complete!
echo ============================================
echo.
echo Files updated in: %LOCAL_PATH%
echo.
echo Next steps:
echo 1. Make sure XAMPP Apache and MySQL are running
echo 2. Import setup_database.sql into phpMyAdmin to create tables
echo 3. Double-click start-backend.bat
echo 4. Double-click start-frontend.bat  
echo 5. Visit http://localhost:5173
echo.
echo To debug signup issues:
echo 1. Import setup_database.sql into phpMyAdmin first!
echo 2. Double-click test-connection.bat
echo 3. Use the form in the browser to test signup
echo 4. Check browser developer tools for errors
echo.
echo IMPORTANT: Make sure you have imported the database schema
echo from setup_database.sql into phpMyAdmin before testing!
echo.
pause