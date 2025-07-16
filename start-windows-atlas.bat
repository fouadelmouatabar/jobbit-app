@echo off
echo Make sure your .env file has MongoDB Atlas connection string!
echo Example: MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/jobbit
set NODE_ENV=development
set PORT=3001
tsx server/index.ts