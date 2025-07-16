Write-Host "Starting Jobbit Application..." -ForegroundColor Green
$env:NODE_ENV="development"
npx tsx server/index.ts