@echo off
echo Installing dependencies (this may take a few minutes)...
npm install --force --legacy-peer-deps
echo.
echo Dependencies installed. Starting frontend...
echo.
echo Your app will be available at: http://localhost:5173
echo.
npx vite --host 0.0.0.0 --port 5173
pause