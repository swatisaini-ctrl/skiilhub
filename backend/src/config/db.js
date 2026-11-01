import mongoose from 'mongoose';

let isConnecting = false;

export const connectDB = async () => {
  const mongoURI =
    process.env.MONGODB_URI ||
    process.env.MONGO_URI ||
    'mongodb://127.0.0.1:27017/skillhub';

  if (mongoose.connection.readyState === 1) {
    console.log('✅ MongoDB already connected.');
    return;
  }

  if (isConnecting) return;

  try {
    isConnecting = true;
    const conn = await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of hanging
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}/${conn.connection.name}`);
  } catch (error) {
    // Sanitize any accidental password exposure in error strings
    const sanitizedError = (error.message || '').replace(
      /:([^:@]+)@/,
      ':****@'
    );
    console.error(`⚠️ MongoDB Connection Notice: ${sanitizedError}`);
    console.error('💡 Check your MONGODB_URI in backend/.env');
  } finally {
    isConnecting = false;
  }
};

// Returns current status of database connection for health check and diagnostics
export const getDatabaseStatus = () => {
  const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  const stateIndex = mongoose.connection.readyState;
  const state = states[stateIndex] || 'unknown';

  return {
    isConnected: stateIndex === 1,
    state,
    host: stateIndex === 1 ? mongoose.connection.host : null,
    databaseName: stateIndex === 1 ? mongoose.connection.name : null,
  };
};

export default connectDB;
