const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  // If no local MongoDB, try in-memory server
  if (!uri || uri.includes('127.0.0.1') || uri.includes('localhost')) {
    try {
      const conn = await mongoose.connect(uri);
      console.log(`MongoDB connected: ${conn.connection.host}`);
      return;
    } catch {
      console.log('Local MongoDB not found. Starting in-memory MongoDB...');
      try {
        const { MongoMemoryServer } = require('mongodb-memory-server');
        const mongod = await MongoMemoryServer.create();
        const memUri = mongod.getUri();
        const conn = await mongoose.connect(memUri);
        console.log(`In-memory MongoDB running: ${conn.connection.host}`);
        console.log('  Note: Data will be lost on restart. Set MONGODB_URI for persistence.\n');
        return;
      } catch {
        console.error('\nNo MongoDB available. Please either:');
        console.error('  1. Install MongoDB locally, OR');
        console.error('  2. Set MONGODB_URI in .env to a MongoDB Atlas URI');
        console.error('     (Free at https://www.mongodb.com/atlas)\n');
        process.exit(1);
      }
    }
  }

  // Remote MongoDB URI (Atlas, etc.)
  try {
    const conn = await mongoose.connect(uri);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  }
};

module.exports = connectDB;
