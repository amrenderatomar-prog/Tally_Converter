import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

let isConnected = false;


export async function connectToMongoDB() {
  // Return if already connected
  if (isConnected) {
    console.log('✅ MongoDB already connected');
    return true;
  }

  // Check if MongoDB URI is provided
  if (!process.env.MONGODB_URI) {
    console.warn('⚠️  MONGODB_URI not found in .env - database disabled');
    return false;
  }

  try {
    // Connection options for optimal performance and reliability
    const options = {
      maxPoolSize: 10, // Maximum number of connections in the pool
      minPoolSize: 2, // Minimum number of connections in the pool
      serverSelectionTimeoutMS: 5000, // Timeout for initial server selection
      socketTimeoutMS: 45000, // Timeout for socket operations
      family: 4, // Use IPv4, skip IPv6
      retryWrites: true, // Retry write operations on transient errors
      retryReads: true, // Retry read operations on transient errors
    };

    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, options);

    isConnected = true;
    console.log('✅ MongoDB Atlas connected successfully');
    console.log(`📊 Database: ${mongoose.connection.name}`);

    // Handle connection events
    mongoose.connection.on('error', (error) => {
      console.error('❌ MongoDB connection error:', error.message);
      isConnected = false;
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️  MongoDB disconnected. Attempting to reconnect...');
      isConnected = false;
    });

    mongoose.connection.on('reconnected', () => {
      console.log('✅ MongoDB reconnected successfully');
      isConnected = true;
    });

    return true;
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    isConnected = false;
    return false;
  }
}

/**
 * Disconnect from MongoDB
 * @returns {Promise<void>}
 */
export async function disconnectFromMongoDB() {
  if (!isConnected) {
    return;
  }

  try {
    await mongoose.disconnect();
    isConnected = false;
    console.log('👋 MongoDB disconnected gracefully');
  } catch (error) {
    console.error('❌ Error disconnecting from MongoDB:', error.message);
  }
}

/**
 * Check MongoDB connection status
 * @returns {boolean} Connection status
 */
export function isMongoDBConnected() {
  return isConnected && mongoose.connection.readyState === 1;
}

/**
 * Get MongoDB connection stats
 * @returns {Object} Connection statistics
 */
export function getConnectionStats() {
  return {
    isConnected: isMongoDBConnected(),
    readyState: mongoose.connection.readyState,
    host: mongoose.connection.host,
    name: mongoose.connection.name,
    models: Object.keys(mongoose.connection.models),
  };
}

// Handle process termination
process.on('SIGINT', async () => {
  await disconnectFromMongoDB();
  process.exit(0);
});

export default mongoose;
