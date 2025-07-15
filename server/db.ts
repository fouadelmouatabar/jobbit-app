/* ===================================
 * MONGODB DATABASE CONNECTION
 * ===================================
 * MongoDB connection using Mongoose with environment configuration
 */

import mongoose from 'mongoose';

// MongoDB connection string from environment variables
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/jobbit';

// Add database name to Atlas URI if not present
const getMongoURI = () => {
  console.log('Original MONGODB_URI:', MONGODB_URI);
  if (MONGODB_URI.includes('mongodb+srv://') && !MONGODB_URI.includes('jobbit')) {
    const newURI = MONGODB_URI.replace('mongodb.net/', 'mongodb.net/jobbit');
    console.log('Modified MONGODB_URI:', newURI);
    return newURI;
  }
  return MONGODB_URI;
};

// Connection options for MongoDB
const options = {
  // Connection pool settings
  maxPoolSize: 10,
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
};

// Connect to MongoDB
export const connectDB = async () => {
  try {
    const mongoURI = getMongoURI();
    console.log('Connecting to MongoDB...');
    await mongoose.connect(mongoURI, options);
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

// Handle connection events
mongoose.connection.on('connected', () => {
  console.log('Mongoose connected to MongoDB');
});

mongoose.connection.on('error', (err) => {
  console.error('Mongoose connection error:', err);
});

mongoose.connection.on('disconnected', () => {
  console.log('Mongoose disconnected from MongoDB');
});

// Graceful shutdown
process.on('SIGINT', async () => {
  await mongoose.connection.close();
  console.log('MongoDB connection closed through app termination');
  process.exit(0);
});

export default mongoose;