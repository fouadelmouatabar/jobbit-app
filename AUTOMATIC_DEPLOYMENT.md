# Automatic Local Deployment Guide

I've created automated scripts to apply all the necessary changes to your local XAMPP installation.

## Option 1: Windows Batch Script (Simple)

**Download and run:** `deploy-to-local.bat`

1. **Copy this file** to any location on your computer
2. **Double-click** `deploy-to-local.bat`
3. **Follow the prompts** - it will automatically:
   - Fix database configuration for MySQL
   - Create test backend file
   - Update start scripts with correct XAMPP paths
   - Create connection test script

## Option 2: PowerShell Script (Advanced)

**Download and run:** `sync-local-files.ps1`

1. **Right-click** the file → "Run with PowerShell"
2. If you get execution policy errors:
   ```powershell
   Set-ExecutionPolicy -ExecutionPolicy Bypass -Scope Process
   .\sync-local-files.ps1
   ```

## What These Scripts Do Automatically

### ✅ Database Configuration
- Changes `$useSQLite = false` in database config
- Sets correct MySQL credentials for XAMPP
- Ensures connection to your `jobbit` database

### ✅ Start Scripts  
- Creates `start-backend.bat` with correct XAMPP PHP path
- Creates `start-frontend.bat` with dependency installation
- Both scripts have proper error handling

### ✅ Testing Tools
- Creates `test-backend.php` for backend connectivity testing
- Creates `test-connection.bat` for quick API testing
- Provides clear success/error messages

### ✅ Path Fixes
- Uses `C:\xampp\php\php.exe` instead of system PHP
- Configures all scripts for XAMPP environment
- Handles Windows-specific file paths

## After Running the Script

### 1. Start XAMPP Services
- Open XAMPP Control Panel
- Start Apache and MySQL (both should show green)

### 2. Test the Setup
- Double-click `test-connection.bat`
- Should show successful JSON responses

### 3. Run Your App
- Double-click `start-backend.bat` (keeps running)
- Double-click `start-frontend.bat` (opens new window)
- Visit http://localhost:5173

### 4. Test Signup
- Try registering a new user
- The "Unexpected end of JSON input" error should be gone
- Check phpMyAdmin to see new user in database

## Manual Alternative

If scripts don't work, manually apply these changes:

### Fix Database Config
Edit `C:\xampp\htdocs\Jobbit\api\config\database.php`:
```php
private $useSQLite = false;  // Change from true to false
```

### Create Start Scripts
Save these as `.bat` files in your project folder:

**start-backend.bat:**
```batch
C:\xampp\php\php.exe -S localhost:8080 start_php_server.php
pause
```

**start-frontend.bat:**
```batch
npm install --force --legacy-peer-deps
npx vite
pause
```

The automated scripts handle all these changes and more, ensuring your local setup matches the working configuration.