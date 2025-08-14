# XAMPP Next Steps - Get Jobbit Running

## Step 1: Start XAMPP Services

1. **Open XAMPP Control Panel** (should be on desktop or Start menu)
2. **Start these services:**
   - ✅ **Apache** - Click "Start" button
   - ✅ **MySQL** - Click "Start" button
3. **Wait for green status** - both should show "Running"

## Step 2: Copy Project Files

**Copy your entire Jobbit project folder to:**
```
C:\xampp\htdocs\jobbit\
```

Your folder structure should look like:
```
C:\xampp\htdocs\jobbit\
├── api/                    # PHP backend
├── client/                 # React frontend
├── index.html
├── package.json
├── setup_database.sql
├── start_php_server.php
└── ... (all other files)
```

## Step 3: Create Database

1. **Open browser** and go to: http://localhost/phpmyadmin
2. **Login** (usually no password needed for XAMPP)
3. **Click "New"** in left sidebar
4. **Database name:** `jobbit`
5. **Click "Create"**

## Step 4: Import Database Schema

1. **Select `jobbit` database** from left sidebar
2. **Click "Import" tab**
3. **Choose file:** Browse to your `setup_database.sql`
4. **Click "Go"** at bottom
5. **Should see success message** and tables created

## Step 5: Configure Database Connection

**Edit this file:** `C:\xampp\htdocs\jobbit\api\config\database.php`

Make sure it has:
```php
private $host = 'localhost';
private $database = 'jobbit';
private $username = 'root';
private $password = '';  // Empty for XAMPP default
```

## Step 6: Install Frontend Dependencies

**Open Command Prompt** and navigate to your project:
```bash
cd C:\xampp\htdocs\jobbit
npm install
```

## Step 7: Start Frontend Server

**Still in Command Prompt:**
```bash
npm run dev
```

This starts the React frontend.

## Step 8: Access Your App

**Open these URLs in browser:**
- **Main App:** http://localhost:5173 (or whatever port npm shows)
- **Database Admin:** http://localhost/phpmyadmin
- **Test API:** http://localhost/jobbit/api/ (if needed)

## Step 9: Test the App

**Try logging in with sample data:**
- **Email:** `jobseeker@example.com`
- **Password:** `password`

Or register a new account!

## Troubleshooting

### If Apache won't start:
- **Port 80 might be busy** - Stop IIS or other web servers
- **Or change Apache port** in XAMPP config

### If MySQL won't start:
- **Port 3306 might be busy** - Stop other MySQL services
- **Check Windows Services** for conflicting MySQL

### If npm install fails:
- **Try:** `npm install --force`
- **Or use:** `npm install --legacy-peer-deps`

### If frontend won't start:
- **Check if port 5173 is free**
- **Try:** `npm run dev -- --port 3000`

Ready to test your Jobbit application!