# Fix "Unexpected end of JSON input" Error - Quick Guide

## The Problem
When you click "Create Account", you get: `Failed to execute 'json' on 'Response': Unexpected end of JSON input`

This means the PHP backend is **not returning valid JSON** or **crashing silently**.

## Quick Fix Steps

### 1. **Run the Updated deploy-to-local.bat**
The updated script will:
- ✅ Fix database configuration for MySQL
- ✅ Add missing password functions
- ✅ Create debug tools

### 2. **Check Database Setup**
1. Open **phpMyAdmin**: http://localhost/phpmyadmin
2. Check if database `jobbit` exists
3. If missing, run the SQL from `setup_database.sql`

### 3. **Debug the Signup**
After running deploy-to-local.bat:
1. Start your backend: `start-backend.bat`
2. Open: http://localhost:8080/debug-signup.php
3. Use the test form to see exact error messages

### 4. **Common Causes & Solutions**

| Problem | Solution |
|---------|----------|
| Database `jobbit` doesn't exist | Import `setup_database.sql` in phpMyAdmin |
| `users` table missing | Import the SQL schema |
| Password functions missing | Use updated deploy script |
| CORS errors | Backend not running on port 8080 |
| Empty response | PHP fatal error - check debug page |

### 5. **Manual Debug**
If automated tools don't work:

**Test the API directly:**
```bash
curl -X POST http://localhost:8080/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{"email":"test@test.com","password":"password123","firstName":"Test","lastName":"User","role":"job_seeker"}'
```

**Check for PHP errors:**
- Enable error display in PHP
- Check XAMPP error logs
- Look at browser Network tab for 500 errors

### 6. **Expected Result**
After fixes, signup should return:
```json
{
  "user": {
    "id": 1,
    "email": "test@test.com",
    "firstName": "Test",
    "lastName": "User",
    "role": "job_seeker"
  },
  "token": "jwt-token-here"
}
```

## Next Steps
1. Run updated `deploy-to-local.bat`
2. Test with the debug page
3. If still broken, check the specific error message in debug output