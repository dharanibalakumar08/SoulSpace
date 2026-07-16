const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/soulspace';
  
  try {
    // Mongoose 8.x handles useNewUrlParser and useUnifiedTopology internally
    const conn = await mongoose.connect(uri);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (err) {
    console.error('❌ MongoDB Connection Error:', err.message);
    console.error('\n⚠️  Troubleshooting Steps:');
    console.error('1. Make sure your local MongoDB server is running:');
    console.error('   - On Windows: Open Services and start "MongoDB Server", or run: net start MongoDB');
    console.error('   - On macOS/Linux: Run: brew services start mongodb-community OR sudo systemctl start mongod');
    console.error('2. Alternatively, check if MONGODB_URI in backend/.env is set to a valid MongoDB Atlas connection string.');
    console.log('\n🔄 Mongoose will attempt to reconnect in the background when the database becomes available...\n');
  }
};

// Listen for connection events to log status changes dynamically
mongoose.connection.on('connected', () => {
  console.log('💚 Mongoose active connection established successfully.');
});

mongoose.connection.on('disconnected', () => {
  console.warn('⚠️  Mongoose connection disconnected.');
});

mongoose.connection.on('error', (err) => {
  console.error('🚨 Mongoose connection error event:', err.message);
});

module.exports = connectDB;
