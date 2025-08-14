# XAMPP Setup Guide - Easiest Way to Run Jobbit

## Why XAMPP?
- Simplest setup for Windows
- Includes PHP, MySQL, Apache in one package
- No Docker complications
- Works reliably on Windows

## Step-by-Step Setup

### 1. Download & Install XAMPP
- Go to: https://www.apachefriends.org/download.html
- Download XAMPP for Windows (PHP 8.3+)
- Install to default location: `C:\xampp`

### 2. Start Services
- Open XAMPP Control Panel
- Click "Start" for:
  - ✅ **Apache** (for web server)
  - ✅ **MySQL** (for database)

### 3. Setup Project Files

#### A. Copy Project to XAMPP Directory
```bash
# Copy all your project files to:
C:\xampp\htdocs\jobbit\
```

#### B. Create Database
- Open browser: http://localhost/phpmyadmin
- Username: `root`, Password: (leave empty)
- Click "New" to create database
- Database name: `jobbit`
- Click "Create"

#### C. Import Database Schema
- Select `jobbit` database
- Click "Import" tab
- Choose your `setup_database.sql` file
- Click "Go"

### 4. Configure Database Connection

Edit `C:\xampp\htdocs\jobbit\api\config\database.php`:

```php
<?php
class Database {
    private $host = 'localhost';
    private $database = 'jobbit';
    private $username = 'root';
    private $password = '';  // Empty for XAMPP default
    // ... rest of the class stays the same
}
?>
```

### 5. Install Frontend Dependencies

Open Command Prompt in project folder:
```bash
cd C:\xampp\htdocs\jobbit
npm install
```

### 6. Start Frontend Development Server

```bash
# In the project folder:
npm run dev
```

This will start Vite dev server on http://localhost:5173

### 7. Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost/jobbit/start_php_server.php (or direct PHP)
- **Database Admin**: http://localhost/phpmyadmin

## Alternative: Use Built-in PHP Server

If you prefer separate servers like Docker setup:

### Terminal 1: PHP Backend
```bash
cd C:\xampp\htdocs\jobbit
php -S localhost:8080 start_php_server.php
```

### Terminal 2: React Frontend
```bash
cd C:\xampp\htdocs\jobbit  
npm run dev
```

Then access:
- **Frontend**: http://localhost:5173
- **Backend**: http://localhost:8080

## Configuration for Vite

Update `vite.config.ts` to point to correct backend:

```typescript
export default defineConfig({
  // ... other config
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8080',  // PHP server
        changeOrigin: true
      }
    }
  }
});
```

## Test the Setup

### 1. Test Database
- Go to: http://localhost/phpmyadmin
- Check if `jobbit` database exists
- Verify tables: `users`, `jobs`, `applications`, etc.

### 2. Test Backend API
- Open browser: http://localhost:8080/api/jobs
- Should return JSON (empty array `[]` is OK)

### 3. Test Frontend
- Open browser: http://localhost:5173
- Should show Jobbit homepage
- Try registration with test data

### 4. Test Login
- Email: `jobseeker@example.com`
- Password: `password`

## Benefits of XAMPP Setup

✅ **Simple**: No Docker complexity
✅ **Reliable**: Works on all Windows versions
✅ **Debug-friendly**: Easy to see PHP errors
✅ **Database GUI**: phpMyAdmin included
✅ **Fast**: No container overhead

This should get your Jobbit application running smoothly on Windows!