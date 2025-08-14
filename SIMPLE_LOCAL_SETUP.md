# Simplest Local Setup - No XAMPP Needed

## Method 1: Use Existing Tools

### Check What You Have:
```bash
# Check if PHP is installed
php --version

# Check if MySQL is installed  
mysql --version

# Check if Node.js is installed
node --version
npm --version
```

### If You Have PHP + MySQL:

1. **Start MySQL Service:**
   ```bash
   # Windows
   net start mysql
   
   # Or through Services.msc → Start MySQL service
   ```

2. **Create Database:**
   ```bash
   mysql -u root -p -e "CREATE DATABASE jobbit"
   mysql -u root -p jobbit < setup_database.sql
   ```

3. **Install Frontend Dependencies:**
   ```bash
   npm install
   ```

4. **Start Both Servers:**
   ```bash
   # Terminal 1: PHP Backend
   php -S localhost:8080 start_php_server.php
   
   # Terminal 2: Frontend
   npm run dev
   ```

5. **Access:** http://localhost:5173

## Method 2: Portable XAMPP

1. **Download Portable XAMPP** (no installation needed)
2. **Extract to any folder** (like C:\xampp-portable)
3. **Run xampp-control.exe**
4. **No UAC issues** with portable version

## Method 3: Laravel Valet (Advanced)

If you're familiar with PHP development:
```bash
composer global require laravel/valet
valet install
valet park /path/to/your/projects
```

## Method 4: PHP Built-in + SQLite

Simplest of all - no MySQL needed:

1. **Update database config** to use SQLite:
   ```php
   // api/config/database.php
   private $useSQLite = true;
   ```

2. **Start servers:**
   ```bash
   php -S localhost:8080 start_php_server.php
   npm run dev
   ```

3. **SQLite database** will be created automatically

## Quick Test Without Setup

Just to see the frontend working:

```bash
# In your project folder:
npm install
npm run dev
```

Visit http://localhost:5173 - you'll see the frontend even without backend.

## Windows-Specific Tools

### Option A: Laragon (XAMPP Alternative)
- Download: https://laragon.org/
- Lightweight, no UAC issues
- Auto-starts services

### Option B: WAMP64
- Download: http://www.wampserver.com/
- Usually fewer Windows permission issues

### Option C: Docker Desktop Alternative
If Docker was your preference:
- Try Docker Desktop with WSL2 backend
- Or use Podman Desktop (Docker alternative)

The **portable XAMPP** or **direct PHP/MySQL** approach will definitely work without UAC complications!