# Run Jobbit Servers - Simple Method

## Skip the npm dependency issues - just run directly:

### Terminal 1: PHP Backend
```cmd
cd C:\xampp\htdocs\Jobbit
php -S localhost:8080 start_php_server.php
```
Keep this terminal open - it will show PHP server logs.

### Terminal 2: Frontend (New Command Prompt)
```cmd
cd C:\xampp\htdocs\Jobbit
npx vite
```
This will start the React frontend.

## Expected Output:

### PHP Terminal should show:
```
PHP 8.x Development Server (http://localhost:8080) started
```

### Vite Terminal should show:
```
Local:   http://localhost:5173/
Network: use --host to expose
```

## Access Your App:
- **Main Application**: http://localhost:5173
- **Backend API Test**: http://localhost:8080/api/jobs

## Test Login:
- Email: `jobseeker@example.com` 
- Password: `password`

## If Vite fails:
Try: `npm run dev:frontend` or install vite globally: `npm install -g vite`