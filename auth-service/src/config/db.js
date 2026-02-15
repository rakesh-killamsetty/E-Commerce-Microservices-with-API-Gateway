const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/ecommerce_auth';
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000,
    });
    console.log('[Auth Service] MongoDB connected');
  } catch (err) {
    console.error('[Auth Service] MongoDB connection error:', err.message);
    process.exit(1);
  }
};

module.exports = { connectDB };
