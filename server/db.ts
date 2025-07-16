/* ===================================
 * MONGODB DATABASE CONNECTION
 * ===================================
 * MongoDB connection using Mongoose ODM with environment configuration
 */

import mongoose from 'mongoose';

// MongoDB connection string from environment variables
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/jobbit';

// MongoDB connection options
const mongoOptions = {
  serverSelectionTimeoutMS: 5000, // 5 second timeout
  socketTimeoutMS: 45000, // 45 second socket timeout
};

// Connect to MongoDB
export const connectDB = async () => {
  try {
    console.log('Connecting to MongoDB...');
    console.log('MongoDB URI:', MONGODB_URI.replace(/\/\/.*@/, '//***:***@')); // Hide credentials
    
    await mongoose.connect(MONGODB_URI, mongoOptions);
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    console.error('Please check:');
    console.error('1. MongoDB is running (if using local MongoDB)');
    console.error('2. Connection string is correct');
    console.error('3. Network connectivity');
    process.exit(1);
  }
};

// Graceful shutdown
process.on('SIGINT', async () => {
  await mongoose.connection.close();
  console.log('MongoDB connection closed through app termination');
  process.exit(0);
});

export default mongoose;