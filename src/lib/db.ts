import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/campusconnect';

if (!MONGODB_URI) {
  console.error('❌ MongoDB: MONGODB_URI environment variable is not defined!');
  throw new Error('Please define the MONGODB_URI environment variable inside .env.local');
}

// Log MongoDB configuration on module load (hide credentials)
console.log('🔧 MongoDB: Configuration loaded');
console.log('📍 MongoDB URI:', MONGODB_URI.replace(/\/\/.*@/, '//***:***@'));

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var mongoose: MongooseCache | undefined;
}

let cached: MongooseCache = global.mongoose || { conn: null, promise: null };

if (!global.mongoose) {
  global.mongoose = cached;
}

async function connectDB() {
  if (cached.conn) {
    console.log('✅ MongoDB: Using existing connection');
    return cached.conn;
  }

  if (!cached.promise) {
    console.log('🔄 MongoDB: Establishing new connection...');
    console.log('📍 MongoDB URI:', MONGODB_URI.replace(/\/\/.*@/, '//***:***@')); // Hide credentials in logs
    
    const opts = {
      bufferCommands: false,
    };

    cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
      console.log('✅ MongoDB: Successfully connected to database');
      console.log('📊 MongoDB: Database name:', mongoose.connection.db?.databaseName);
      return mongoose;
    }).catch((error) => {
      console.error('❌ MongoDB: Connection error:', error.message);
      throw error;
    });
  }

  try {
    cached.conn = await cached.promise;
    // Log connection state
    const state = mongoose.connection.readyState;
    const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
    console.log(`📡 MongoDB: Connection state: ${states[state] || 'unknown'}`);
  } catch (e) {
    cached.promise = null;
    console.error('❌ MongoDB: Failed to connect:', e);
    throw e;
  }

  return cached.conn;
}

export default connectDB;

