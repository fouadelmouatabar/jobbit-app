@echo off
echo ========================================
echo    Starting Jobbit Application
echo ========================================
echo.

echo Checking Node.js installation...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo Checking npm installation...
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: npm is not installed or not in PATH
    pause
    exit /b 1
)

echo Installing dependencies...
npm install

echo.
echo Starting the application...
echo Open your browser to http://localhost:5000
echo Press Ctrl+C to stop the server
echo.

npx tsx server/index.ts