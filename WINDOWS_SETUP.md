# Windows Setup Guide for Jobbit

## Step 1: Install Node.js
1. Download Node.js from https://nodejs.org/ (LTS version)
2. Install it with default settings
3. Restart your command prompt/PowerShell

## Step 2: Verify Installation
Open Command Prompt or PowerShell and run:
```cmd
node --version
npm --version
```

## Step 3: Navigate to Project Directory
```cmd
cd C:\path\to\your\jobbit\project
```

## Step 4: Install Dependencies
```cmd
npm install
```

## Step 5: Start the Application (Choose ONE method)

### Method 1: Using npx (Recommended)
```cmd
npx tsx server/index.ts
```

### Method 2: Using npm with cross-env
First install cross-env globally:
```cmd
npm install -g cross-env
```
Then run:
```cmd
cross-env NODE_ENV=development npx tsx server/index.ts
```

### Method 3: Using PowerShell
```powershell
$env:NODE_ENV="development"
npx tsx server/index.ts
```

## Step 6: Set up MongoDB
Since you're on Windows, I recommend MongoDB Atlas (cloud database):

1. Go to https://cloud.mongodb.com/
2. Create free account
3. Create cluster (M0 free tier)
4. Create database user
5. Whitelist IP address (0.0.0.0/0 for development)
6. Get connection string
7. Update .env file with your connection string

## Troubleshooting

### If you get "tsx command not found":
```cmd
npm install -g tsx
```

### If you get permission errors:
Run Command Prompt as Administrator

### If port 5000 is busy:
Check what's using it:
```cmd
netstat -ano | findstr :5000
```

### If MongoDB connection fails:
Make sure your .env file has the correct MongoDB URI from Atlas