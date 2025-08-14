# Debug Signup Error - "Unexpected end of JSON input"

## Problem Found
Your PHP backend was configured to use SQLite in-memory database, but you set up MySQL with XAMPP.

## Fix Applied
✅ Changed `$useSQLite = false` in `api/config/database.php`

## Test the Fix

### 1. Restart PHP Backend
Stop your PHP server (Ctrl+C) and restart:
```cmd
C:\xampp\php\php.exe -S localhost:8080 start_php_server.php
```

### 2. Test Backend Connection
Visit: http://localhost:8080/test-backend.php
Should show:
```json
{
  "status": "success",
  "message": "Backend is working",
  "database": "connected",
  "users_count": 4
}
```

### 3. Test API Endpoints
```bash
# Test register endpoint
curl -X POST http://localhost:8080/api/auth/register ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"test@example.com\",\"password\":\"password123\",\"firstName\":\"Test\",\"lastName\":\"User\",\"role\":\"job_seeker\"}"
```

### 4. Check Database in phpMyAdmin
- Go to: http://localhost/phpmyadmin
- Select `jobbit` database
- Check if tables exist: `users`, `jobs`, `applications`, etc.

## Common Issues & Fixes

### If "Database connection failed"
1. **Check XAMPP MySQL is running** (green in control panel)
2. **Verify database credentials** in `api/config/database.php`:
   ```php
   private $host = 'localhost';
   private $database = 'jobbit';
   private $username = 'root';
   private $password = '';  // Empty for XAMPP default
   ```

### If "Table doesn't exist"
Re-import the database:
```cmd
mysql -u root -p jobbit < setup_database.sql
```

### If still getting JSON errors
Check browser developer tools (F12) → Network tab → Look at the actual response from the server.

## Expected Result
After the fix, signup should work properly and return valid JSON responses.