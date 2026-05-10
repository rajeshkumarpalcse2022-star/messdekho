// ============================================
// DATABASE CONNECTION CONFIG
// ============================================

const mongoose = require('mongoose');

let isShuttingDown = false;

const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGO_URI;

    if (!mongoURI) {
      throw new Error('MONGO_URI is not defined in .env file');
    }

    const connection = await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000, // 5 seconds
      socketTimeoutMS: 45000,
    });

    console.log('✅ MongoDB Connected Successfully');

    return connection;

  } catch (error) {
    console.error(`❌ MongoDB Connection Failed: ${error.message}`);

    // Exit process with failure code
    process.exit(1);
  }
};

// Disconnect from database (for graceful shutdown)
const disconnectDB = async () => {
  try {
    isShuttingDown = true;
    await mongoose.disconnect();
  } catch (error) {
    console.error(`❌ Error disconnecting from MongoDB: ${error.message}`);
  }
};

// Handle connection events
mongoose.connection.on('disconnected', () => {
  if (isShuttingDown) {
    return;
  }

  console.log('⚠️  MongoDB disconnected');
});

mongoose.connection.on('error', (error) => {
  console.error(`❌ MongoDB error: ${error.message}`);
});

mongoose.connection.on('reconnected', () => {
  isShuttingDown = false;
  console.log('✅ MongoDB reconnected');
});

module.exports = {
  connectDB,
  disconnectDB
};
