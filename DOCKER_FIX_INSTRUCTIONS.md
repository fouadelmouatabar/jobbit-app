# Fix Docker Setup Instructions

## Problem Summary
Your Docker setup failed due to:
1. ✅ SQL syntax error (FIXED in setup_database.sql)
2. ❌ Missing frontend script in package.json

## Quick Fix Steps

### Step 1: Stop Current Containers
```bash
docker-compose down
```

### Step 2: Replace Files
Replace these two files in your local project folder:

#### A. Replace package.json
Copy the content from `package-local.json` and paste it into your `package.json` file.

**OR manually add this script to your package.json:**
```json
"scripts": {
  "dev:frontend": "vite",
  // ... your other scripts
}
```

#### B. The setup_database.sql is already fixed (line 106)

### Step 3: Restart Docker
```bash
docker-compose up -d
```

### Step 4: Check Status
```bash
docker-compose ps
```

You should see all 4 services running:
- jobbit_mysql (healthy)
- jobbit_php (running)
- jobbit_frontend (running) 
- jobbit_phpmyadmin (running)

### Step 5: Access the App
- **Main App**: http://localhost:3000
- **API**: http://localhost:8080
- **Database Admin**: http://localhost:8081

## Alternative: Manual Local Setup

If Docker continues to have issues:

### Option 1: Use XAMPP
1. Install XAMPP
2. Copy project to `C:\xampp\htdocs\jobbit`
3. Start Apache + MySQL
4. Import database: `mysql -u root -p jobbit < setup_database.sql`
5. Run: `npm install && npm run dev:frontend`

### Option 2: Separate Servers
```bash
# Terminal 1: PHP Backend
php -S localhost:8080 start_php_server.php

# Terminal 2: React Frontend  
npm run dev:frontend
```

## Test Login
- Email: `jobseeker@example.com`
- Password: `password`

The app should now work at http://localhost:3000!