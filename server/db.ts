/* ===================================
 * POSTGRESQL DATABASE CONNECTION
 * ===================================
 * PostgreSQL connection using Drizzle ORM with environment configuration
 */

import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

// PostgreSQL connection string from environment variables
const DATABASE_URL = process.env.DATABASE_URL || 'postgresql://localhost:5432/jobbit';

// Create PostgreSQL client
const queryClient = postgres(DATABASE_URL, {
  max: 10,
  idle_timeout: 20,
  connect_timeout: 10,
});

// Create Drizzle database instance
export const db = drizzle(queryClient);

// Connect to PostgreSQL
export const connectDB = async () => {
  try {
    console.log('Connecting to PostgreSQL...');
    // Test the connection
    await queryClient`SELECT 1`;
    console.log('PostgreSQL connected successfully');
  } catch (error) {
    console.error('PostgreSQL connection error:', error);
    process.exit(1);
  }
};

// Graceful shutdown
process.on('SIGINT', async () => {
  await queryClient.end();
  console.log('PostgreSQL connection closed through app termination');
  process.exit(0);
});

export default db;