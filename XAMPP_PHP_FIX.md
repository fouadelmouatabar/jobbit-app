# Fix PHP Path Issue with XAMPP

## The Problem
Windows doesn't know where XAMPP's PHP is located.

## Solution 1: Use Full Path
Instead of `php`, use the full XAMPP path:

```cmd
C:\xampp\php\php.exe -S localhost:8080 start_php_server.php
```

## Solution 2: Add PHP to PATH (Permanent Fix)

1. **Open System Properties**:
   - Press `Win + R` → type `sysdm.cpl` → Enter
   - Or: Right-click "This PC" → Properties → Advanced System Settings

2. **Environment Variables**:
   - Click "Environment Variables" button
   - Under "System Variables", find and select "Path"
   - Click "Edit"

3. **Add XAMPP PHP**:
   - Click "New"
   - Add: `C:\xampp\php`
   - Click "OK" on all dialogs

4. **Restart Command Prompt** and try `php -S localhost:8080 start_php_server.php`

## Solution 3: Use the Batch File
Just double-click the `start-backend.bat` file I created - it uses the full path automatically.

## Quick Test
Try this command to see if PHP works:
```cmd
C:\xampp\php\php.exe --version
```

Should show PHP version information.