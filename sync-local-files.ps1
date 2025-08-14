# PowerShell script to sync Jobbit files to local XAMPP
param(
    [string]$LocalPath = "C:\xampp\htdocs\Jobbit"
)

Write-Host "============================================" -ForegroundColor Cyan
Write-Host "   Jobbit Local Sync Script" -ForegroundColor Cyan  
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

if (-not (Test-Path $LocalPath)) {
    Write-Host "Error: Directory $LocalPath does not exist!" -ForegroundColor Red
    Write-Host "Please copy the project files there first." -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host "Syncing to: $LocalPath" -ForegroundColor Green
Write-Host ""

# Fix database configuration
Write-Host "1. Fixing database configuration..." -ForegroundColor Yellow

$databaseConfig = @"
<?php
class Database {
    private static `$instance = null;
    private `$connection;
    
    private `$host = 'localhost';
    private `$database = 'jobbit';
    private `$username = 'root';
    private `$password = '';
    
    // Use MySQL database for XAMPP
    private `$useSQLite = false;
    
    private function __construct() {
        try {
            if (`$this->useSQLite) {
                // Using SQLite for demonstration
                `$this->connection = new PDO(
                    'sqlite::memory:',
                    null,
                    null,
                    [
                        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
                    ]
                );
                `$this->initializeSQLiteSchema();
            } else {
                `$this->connection = new PDO(
                    "mysql:host={`$this->host};dbname={`$this->database};charset=utf8mb4",
                    `$this->username,
                    `$this->password,
                    [
                        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                        PDO::ATTR_EMULATE_PREPARES => false
                    ]
                );
            }
        } catch (PDOException `$e) {
            throw new Exception("Database connection failed: " . `$e->getMessage());
        }
    }
    
    private function initializeSQLiteSchema() {
        // SQLite schema - not used when useSQLite = false
    }
    
    public static function getInstance() {
        if (self::`$instance === null) {
            self::`$instance = new self();
        }
        return self::`$instance;
    }
    
    public function getConnection() {
        return `$this->connection;
    }
}

// Global database instance
`$database = Database::getInstance();
`$db = `$database->getConnection();
?>
"@

$databaseConfig | Out-File -FilePath "$LocalPath\api\config\database.php" -Encoding UTF8
Write-Host "   Database config updated!" -ForegroundColor Green

# Create test backend file
Write-Host "2. Creating backend test file..." -ForegroundColor Yellow

$testBackend = @"
<?php
// Test script to check backend connectivity
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if (`$_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

try {
    // Test database connection
    require_once 'api/config/database.php';
    `$database = Database::getInstance();
    `$db = `$database->getConnection();
    
    // Test query
    `$stmt = `$db->query("SELECT COUNT(*) as count FROM users");
    `$result = `$stmt->fetch();
    
    echo json_encode([
        'status' => 'success',
        'message' => 'Backend is working',
        'database' => 'connected',
        'users_count' => `$result['count']
    ]);
    
} catch (Exception `$e) {
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => `$e->getMessage()
    ]);
}
?>
"@

$testBackend | Out-File -FilePath "$LocalPath\test-backend.php" -Encoding UTF8
Write-Host "   Test backend created!" -ForegroundColor Green

# Create start scripts
Write-Host "3. Creating start scripts..." -ForegroundColor Yellow

$startBackend = @"
@echo off
echo Starting PHP Backend Server...
echo Access API at: http://localhost:8080
echo Press Ctrl+C to stop
C:\xampp\php\php.exe -S localhost:8080 start_php_server.php
pause
"@

$startFrontend = @"
@echo off
echo Installing dependencies if needed...
npm install --force --legacy-peer-deps --silent
echo.
echo Starting React Frontend...  
echo Frontend will be available at: http://localhost:5173
echo Press Ctrl+C to stop
npx vite --host 0.0.0.0
pause
"@

$startBackend | Out-File -FilePath "$LocalPath\start-backend.bat" -Encoding ASCII
$startFrontend | Out-File -FilePath "$LocalPath\start-frontend.bat" -Encoding ASCII
Write-Host "   Start scripts created!" -ForegroundColor Green

# Create test script
Write-Host "4. Creating test script..." -ForegroundColor Yellow

$testScript = @"
@echo off
echo Testing Jobbit Backend...
echo.
echo 1. Testing database connection...
curl -s http://localhost:8080/test-backend.php
echo.
echo 2. Testing API endpoint...
curl -s http://localhost:8080/api/jobs  
echo.
echo If you see JSON responses above, the backend is working!
pause
"@

$testScript | Out-File -FilePath "$LocalPath\test-connection.bat" -Encoding ASCII
Write-Host "   Test script created!" -ForegroundColor Green

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "   Sync Complete!" -ForegroundColor Green
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Files updated in: $LocalPath" -ForegroundColor White
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Make sure XAMPP Apache and MySQL are running" -ForegroundColor White
Write-Host "2. Double-click start-backend.bat" -ForegroundColor White
Write-Host "3. Double-click start-frontend.bat" -ForegroundColor White
Write-Host "4. Visit http://localhost:5173" -ForegroundColor White
Write-Host ""
Write-Host "To test: Double-click test-connection.bat" -ForegroundColor Cyan
Write-Host ""
Read-Host "Press Enter to exit"