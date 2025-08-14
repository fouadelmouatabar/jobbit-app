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

REM Create test backend file
echo Creating backend test file...
(
echo ^<?php
echo // Test script to check backend connectivity
echo header^('Content-Type: application/json'^);
echo header^('Access-Control-Allow-Origin: *'^);
echo header^('Access-Control-Allow-Methods: GET, POST, OPTIONS'^);
echo header^('Access-Control-Allow-Headers: Content-Type, Authorization'^);
echo 
echo if ^($_SERVER['REQUEST_METHOD'] === 'OPTIONS'^) {
echo     exit^(0^);
echo }
echo 
echo try {
echo     // Test database connection
echo     require_once 'api/config/database.php';
echo     $database = Database::getInstance^(^);
echo     $db = $database-^>getConnection^(^);
echo     
echo     // Test query
echo     $stmt = $db-^>query^("SELECT COUNT^(*^) as count FROM users"^);
echo     $result = $stmt-^>fetch^(^);
echo     
echo     echo json_encode^([
echo         'status' =^> 'success',
echo         'message' =^> 'Backend is working',
echo         'database' =^> 'connected',
echo         'users_count' =^> $result['count']
echo     ]^);
echo     
echo } catch ^(Exception $e^) {
echo     http_response_code^(500^);
echo     echo json_encode^([
echo         'status' =^> 'error',
echo         'message' =^> $e-^>getMessage^(^)
echo     ]^);
echo }
echo ?^>
) > "%LOCAL_PATH%\test-backend.php"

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

REM Create quick test script
(
echo @echo off
echo echo Testing Jobbit Backend...
echo echo.
echo echo 1. Testing database connection...
echo curl -s http://localhost:8080/test-backend.php
echo echo.
echo echo 2. Testing API endpoint...
echo curl -s http://localhost:8080/api/jobs
echo echo.
echo echo If you see JSON responses above, the backend is working!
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
echo 2. Double-click start-backend.bat
echo 3. Double-click start-frontend.bat  
echo 4. Visit http://localhost:5173
echo.
echo To test: Double-click test-connection.bat
echo.
pause