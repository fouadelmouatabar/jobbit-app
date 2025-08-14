# Troubleshoot localhost:3000 Not Working

## Diagnosis Steps

### Step 1: Check Docker Container Status
```bash
docker-compose ps
```

Look for the status of `jobbit_frontend`. It should show "running".

### Step 2: Check Docker Logs
```bash
docker-compose logs jobbit_frontend
```

### Step 3: Check if Port 3000 is Blocked
```bash
# Windows
netstat -ano | findstr :3000

# Mac/Linux  
lsof -i :3000
```

### Step 4: Try Alternative Ports
If port 3000 is blocked, try:
- http://127.0.0.1:3000
- http://localhost:5173 (Vite's default backup port)

## Common Solutions

### Solution 1: Complete Docker Reset
```bash
# Stop everything
docker-compose down

# Remove containers and volumes
docker-compose down -v

# Remove images (optional)
docker system prune

# Restart fresh
docker-compose up -d
```

### Solution 2: Check Windows Firewall/Antivirus
- Temporarily disable Windows Firewall
- Check if antivirus is blocking Docker ports
- Add Docker to antivirus exceptions

### Solution 3: Manual Port Mapping
Edit your `docker-compose.yml` to use different ports:

```yaml
services:
  node:
    ports:
      - "3001:3000"  # Try port 3001 instead
```

Then access: http://localhost:3001

### Solution 4: Run Without Docker (Recommended)

Since Docker is giving issues, let's run locally:

#### A. Install Local Dependencies
```bash
# If you have PHP 8+ and MySQL installed:
npm install
```

#### B. Setup Local Database
```bash
# Create database
mysql -u root -p -e "CREATE DATABASE jobbit"

# Import schema
mysql -u root -p jobbit < setup_database.sql
```

#### C. Update Database Config
Edit `api/config/database.php`:
```php
private $host = 'localhost';
private $database = 'jobbit';  
private $username = 'root';
private $password = 'your_mysql_password';
```

#### D. Start Both Servers
```bash
# Terminal 1: PHP Backend
php -S localhost:8080 start_php_server.php

# Terminal 2: React Frontend
npm run dev
```

### Solution 5: Use XAMPP (Easiest)

1. Download XAMPP from https://www.apachefriends.org/
2. Install and start Apache + MySQL
3. Copy project files to `C:\xampp\htdocs\jobbit\`
4. Access via: http://localhost/jobbit

## Specific Error Diagnosis

### If you see "This site can't be reached"
- Port 3000 is blocked or not listening
- Try: http://127.0.0.1:3000

### If you see "Connection refused"  
- Frontend container crashed
- Check: `docker-compose logs jobbit_frontend`

### If you see blank page
- JavaScript errors in browser console
- Check browser developer tools (F12)

### If you see "Cannot connect to backend"
- PHP backend not running
- Check: `docker-compose logs jobbit_php`
- Try: http://localhost:8080/api/jobs

## Quick Test Commands

### Test Frontend Container
```bash
docker exec -it jobbit_frontend npm run dev
```

### Test Backend API
```bash
curl http://localhost:8080/api/jobs
```

### Test Database Connection
```bash
docker exec -it jobbit_mysql mysql -u jobbit_user -p jobbit -e "SHOW TABLES;"
```

## Most Likely Solutions for Your Case

Based on the error logs you showed:

1. **The frontend container keeps failing** because of the missing script
2. **Even after fixing package.json**, Docker might need a complete reset

**Try this sequence:**
```bash
# 1. Stop everything
docker-compose down -v

# 2. Ensure package.json has dev:frontend script
# (manually edit or copy from package-local.json)

# 3. Clean restart  
docker-compose up -d

# 4. Check logs
docker-compose logs -f jobbit_frontend
```

If that doesn't work, **go with XAMPP** - it's much simpler for local development!