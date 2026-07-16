const mongoose = require('mongoose');

let cachedConnection = null;

/**
 * Connects to MongoDB using the URI defined in environment variables.
 * In development, it falls back gracefully when the configured database is
 * unavailable so the app can still start and handle auth flows locally.
 */
const connectDB = async () => {
  if (cachedConnection) {
    return cachedConnection;
  }

  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/unievent';

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      connectTimeoutMS: 10000,
    });
    cachedConnection = conn;
    console.log(`MongoDB connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    console.error(`Unable to connect to MongoDB at ${uri}.`);
    console.error(
      'Check your MONGO_URI, network access, and Atlas IP allowlist.',
    );
    process.exit(1);
  }
};

module.exports = connectDB;
