# Running Jobbit on Your Local Machine

## Prerequisites

### Required Software
1. **PHP 8.3+** with extensions:
   - PDO
   - PDO_MySQL
   - JSON
   - MBString

2. **MySQL/MariaDB 8.0+**

3. **Node.js 18+** and npm

4. **Web Server** (optional):
   - Apache with mod_rewrite
   - Nginx
   - Or use PHP built-in server

## Installation Options

### Option 1: XAMPP/WAMP/MAMP (Easiest)
1. Download and install XAMPP (cross-platform)
2. Start Apache and MySQL services
3. Extract project files to `htdocs/jobbit/`

### Option 2: Manual Installation

#### Windows
```powershell
# Install PHP
winget install PHP.PHP

# Install MySQL
winget install Oracle.MySQL

# Install Node.js
winget install OpenJS.NodeJS
```

#### macOS
```bash
# Using Homebrew
brew install php mysql node

# Start MySQL
brew services start mysql
```

#### Linux (Ubuntu/Debian)
```bash
# Install dependencies
sudo apt update
sudo apt install php8.3 php8.3-cli php8.3-mysql php8.3-json php8.3-mbstring
sudo apt install mysql-server nodejs npm

# Start MySQL
sudo systemctl start mysql
sudo systemctl enable mysql
```

## Project Setup

### 1. Download Project Files
Copy these essential files to your local directory:

```
jobbit/
├── api/                    # PHP backend
├── client/                 # React frontend
├── index.html             # Main HTML file
├── package.json           # Dependencies
├── vite.config.ts         # Vite configuration
├── tailwind.config.ts     # Tailwind CSS
├── setup_database.sql     # Database schema
├── start_php_server.php   # PHP server router
└── .env.local             # Environment variables
```

### 2. Database Setup

#### Create Database
```sql
-- Connect to MySQL
mysql -u root -p

-- Create database
CREATE DATABASE jobbit CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Create user (optional)
CREATE USER 'jobbit_user'@'localhost' IDENTIFIED BY 'your_password';
GRANT ALL PRIVILEGES ON jobbit.* TO 'jobbit_user'@'localhost';
FLUSH PRIVILEGES;

-- Exit MySQL
EXIT;
```

#### Import Schema
```bash
# Import database schema and sample data
mysql -u root -p jobbit < setup_database.sql
```

### 3. Configure Environment

#### Create .env.local file:
```env
# Database Configuration
DB_HOST=localhost
DB_DATABASE=jobbit
DB_USERNAME=root
DB_PASSWORD=your_mysql_password

# JWT Secret
JWT_SECRET=your-super-secret-jwt-key-here-make-it-long-and-random

# Application URLs
API_URL=http://localhost:8080
FRONTEND_URL=http://localhost:3000
```

#### Update Database Config
Edit `api/config/database.php`:
```php
<?php
class Database {
    private $host = 'localhost';
    private $database = 'jobbit';
    private $username = 'root';
    private $password = 'your_mysql_password';
    
    // Set to false for MySQL
    private $useSQLite = false;
    
    // ... rest of the class
}
?>
```

### 4. Install Dependencies

#### Frontend Dependencies
```bash
# In project root
npm install
```

#### PHP Dependencies (if using Composer)
```bash
# In api/ directory
cd api
composer install
```

## Running the Application

### Method 1: Separate Servers (Recommended)

#### Terminal 1 - PHP Backend
```bash
# From project root
php -S localhost:8080 start_php_server.php
```

#### Terminal 2 - React Frontend
```bash
# From project root
npm run dev
```

### Method 2: Apache/Nginx Setup

#### Apache Configuration
Create virtual host in Apache config:
```apache
<VirtualHost *:80>
    ServerName jobbit.local
    DocumentRoot /path/to/jobbit
    
    <Directory /path/to/jobbit>
        AllowOverride All
        Require all granted
    </Directory>
    
    # Proxy API requests to PHP
    ProxyPass /api/ http://localhost:8080/api/
    ProxyPassReverse /api/ http://localhost:8080/api/
</VirtualHost>
```

#### Nginx Configuration
```nginx
server {
    listen 80;
    server_name jobbit.local;
    root /path/to/jobbit;
    index index.html;

    # Serve static files
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Proxy API requests
    location /api/ {
        proxy_pass http://localhost:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

### Method 3: All-in-One with Docker

#### Create Dockerfile
```dockerfile
FROM php:8.3-apache

# Install PHP extensions
RUN docker-php-ext-install pdo pdo_mysql

# Install Node.js
RUN curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
RUN apt-get install -y nodejs

# Copy project files
COPY . /var/www/html/

# Install frontend dependencies and build
RUN npm install && npm run build

# Configure Apache
RUN a2enmod rewrite
COPY .htaccess /var/www/html/

EXPOSE 80
```

#### Create docker-compose.yml
```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "3000:80"
    depends_on:
      - mysql
    environment:
      - DB_HOST=mysql
      - DB_DATABASE=jobbit
      - DB_USERNAME=root
      - DB_PASSWORD=password

  mysql:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: password
      MYSQL_DATABASE: jobbit
    volumes:
      - mysql_data:/var/lib/mysql
      - ./setup_database.sql:/docker-entrypoint-initdb.d/init.sql

volumes:
  mysql_data:
```

#### Run with Docker
```bash
docker-compose up -d
```

## Testing the Setup

### 1. Test Database Connection
```bash
# Test MySQL connection
mysql -u root -p jobbit -e "SHOW TABLES;"
```

### 2. Test PHP Backend
```bash
# Test API endpoints
curl http://localhost:8080/api/jobs
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password","firstName":"Test","lastName":"User","role":"job_seeker"}'
```

### 3. Test Frontend
- Open browser to `http://localhost:3000`
- Check browser console for errors
- Test registration and login

## Troubleshooting

### Common Issues

#### PHP Not Found
```bash
# Check PHP installation
php --version

# Check PHP extensions
php -m | grep -E "(pdo|mysql|json)"
```

#### MySQL Connection Failed
```bash
# Check MySQL service
# Windows (XAMPP)
net start mysql

# macOS
brew services list | grep mysql

# Linux
sudo systemctl status mysql
```

#### Port Already in Use
```bash
# Check what's using port 8080
netstat -ano | findstr :8080  # Windows
lsof -i :8080                 # macOS/Linux

# Use different port
php -S localhost:8081 start_php_server.php
```

#### Permission Denied
```bash
# Fix file permissions (Linux/macOS)
chmod -R 755 /path/to/jobbit
chown -R www-data:www-data /path/to/jobbit  # Linux
```

## File Upload Configuration

### Create Upload Directories
```bash
mkdir -p api/uploads/cvs
mkdir -p api/uploads/avatars
chmod 777 api/uploads/cvs
chmod 777 api/uploads/avatars
```

### PHP Configuration
Update `php.ini`:
```ini
upload_max_filesize = 10M
post_max_size = 10M
max_execution_time = 300
```

## Production Deployment

### Shared Hosting
1. Upload files via FTP/cPanel
2. Create MySQL database through hosting panel
3. Import `setup_database.sql`
4. Update database credentials in `api/config/database.php`

### VPS/Cloud Server
1. Install LAMP/LEMP stack
2. Clone repository or upload files
3. Configure virtual host
4. Set up SSL certificate
5. Configure domain DNS

## Security Considerations

### Production Checklist
- [ ] Change default database passwords
- [ ] Generate secure JWT secret
- [ ] Enable HTTPS
- [ ] Configure firewall
- [ ] Set proper file permissions
- [ ] Enable PHP security headers
- [ ] Disable PHP error display

### Environment Variables
Never commit sensitive data. Use environment files:
```php
// In production, use environment variables
$host = $_ENV['DB_HOST'] ?? 'localhost';
$database = $_ENV['DB_DATABASE'] ?? 'jobbit';
$username = $_ENV['DB_USERNAME'] ?? 'root';
$password = $_ENV['DB_PASSWORD'] ?? '';
```

Your Jobbit application is now ready to run locally with full functionality!