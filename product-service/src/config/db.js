const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI_PRODUCTS || process.env.MONGODB_URI || 'mongodb://localhost:27017/ecommerce_products';
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000,
    });
    console.log('[Product Service] MongoDB connected');
  } catch (err) {
    console.error('[Product Service] MongoDB connection error:', err.message);
    process.exit(1);
  }
};

module.exports = { connectDB };
