# Migrating to PHP Repl While Keeping Frontend

## Overview
You can create a new PHP Repl and maintain the same React frontend by copying the appropriate files and configuring the setup correctly.

## Step 1: Create New PHP Repl

### Option A: Fork Current Repl
1. Go to your current Repl
2. Click the "Fork" button in top-right
3. In the new fork, we'll change the configuration

### Option B: Create Fresh PHP Repl
1. Go to Replit dashboard
2. Click "Create Repl"
3. Select "PHP" template
4. Name it "jobbit-php" or similar

## Step 2: Copy Frontend Files

### Files to Copy from Current Repl:
```
📁 Frontend (Keep These):
├── client/                 # React frontend
├── index.html             # Main HTML file
├── vite.config.ts         # Vite configuration
├── tailwind.config.ts     # Tailwind styling
├── postcss.config.js      # PostCSS config
├── tsconfig.json          # TypeScript config
├── components.json        # shadcn/ui config
├── package.json           # Frontend dependencies
├── package-lock.json      # Lock file
└── node_modules/          # Dependencies (will reinstall)

📁 Documentation (Keep These):
├── PROJECT_IMPLEMENTATION.md
├── TRANSFORMATION_SUMMARY.md
├── README_PHP_SETUP.md
├── replit.md
└── attached_assets/

📁 PHP Backend (Already Ready):
├── api/                   # Complete PHP implementation
├── setup_database.sql     # MySQL schema
├── start_php_server.php   # PHP server router
└── run_php_demo.sh       # Startup script
```

### Files to Remove/Ignore:
```
❌ Don't Copy These:
├── server/               # Node.js backend (replaced by api/)
├── shared/               # TypeScript schemas (replaced by PHP)
└── drizzle.config.ts     # Drizzle ORM config (using MySQL now)
```

## Step 3: Configuration for PHP Repl

### 1. Update .replit Configuration
```toml
# .replit file for PHP Repl
run = "php -S 0.0.0.0:8080 start_php_server.php"

[nix]
channel = "stable-22_11"

[nix.packages]
php = "latest"
mysql = "latest"
nodejs = "18"

[deployment]
run = ["sh", "-c", "php -S 0.0.0.0:8080 start_php_server.php"]
```

### 2. Update package.json Scripts
```json
{
  "scripts": {
    "dev": "php -S 0.0.0.0:8080 start_php_server.php",
    "frontend": "vite",
    "build": "vite build",
    "preview": "vite preview"
  }
}
```

### 3. Update Vite Configuration
```typescript
// vite.config.ts - Point to PHP backend
export default defineConfig({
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

## Step 4: Database Setup

### Create MySQL Database:
```sql
-- Run this in Repl database tab or terminal
mysql -u root -p < setup_database.sql
```

### Update Database Config:
```php
// api/config/database.php
private $host = 'localhost';
private $database = 'jobbit';
private $username = 'root';
private $password = 'your_mysql_password';
```

## Step 5: Frontend API Calls

### No Changes Needed!
The React frontend will work exactly the same because:
- Same API endpoints (`/api/auth/login`, `/api/jobs`, etc.)
- Same response formats
- Same authentication flow
- Same data structures

### Frontend Files That Stay Unchanged:
```
✅ These work as-is:
├── client/src/lib/queryClient.ts    # API calls
├── client/src/pages/               # All React pages
├── client/src/components/          # All components
├── client/src/hooks/               # Custom hooks
└── client/src/lib/utils.ts         # Utilities
```

## Step 6: Running the Setup

### Terminal Commands:
```bash
# Install frontend dependencies
npm install

# Start PHP backend (Terminal 1)
php -S 0.0.0.0:8080 start_php_server.php

# Start frontend dev server (Terminal 2)
npm run frontend

# Or run everything (if configured)
npm run dev
```

## Step 7: Test Everything Works

### API Endpoints to Test:
```bash
# Test auth
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"employer@example.com","password":"password"}'

# Test jobs
curl http://localhost:8080/api/jobs

# Test with frontend
# Visit http://localhost:3000 (Vite) or configured port
```

## Benefits of This Approach

### ✅ Advantages:
- **Same Frontend**: Zero React code changes needed
- **Same Features**: All functionality preserved
- **Same Design**: UI/UX exactly the same
- **Better Performance**: PHP backend optimizations
- **Easier Deployment**: PHP hosting more accessible

### 🔄 What Changes:
- **Backend Technology**: PHP instead of Node.js
- **Database**: MySQL instead of PostgreSQL  
- **Development**: PHP server instead of Express

## File Copy Strategy

### Manual Copy:
1. Download files from current Repl
2. Upload to new PHP Repl
3. Install dependencies: `npm install`

### Git Approach (if available):
1. Commit current code to Git
2. Clone in new PHP Repl
3. Remove Node.js backend files
4. Configure for PHP

## Expected Result

### Working Full-Stack Application:
- **Frontend**: React + Vite (unchanged)
- **Backend**: PHP + MySQL (new)
- **Database**: All data and relationships preserved
- **Features**: Jobs, applications, messaging, bookmarks (all working)
- **Authentication**: JWT tokens (same for frontend)

The frontend will not know the difference - it will make the same API calls and receive the same responses, just from PHP instead of Node.js!