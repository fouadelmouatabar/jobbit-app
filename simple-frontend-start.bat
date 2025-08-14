@echo off
echo Installing required dependencies...
npm install --force
echo.
echo Starting React Frontend...
echo Frontend will be available at: http://localhost:5173
echo Press Ctrl+C to stop
npx vite --host 0.0.0.0
pause