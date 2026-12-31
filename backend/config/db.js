import mongoose from 'mongoose';
import { ENV } from './env.js';

let isConnected = false;
let isMockMode = false;

export async function connectDB() {
  if (isConnected) return;

  try {
    const opts = {
      serverSelectionTimeoutMS: 3000,
      autoIndex: true,
    };
    await mongoose.connect(ENV.MONGODB_URI, opts);
    isConnected = true;
    isMockMode = false;
    console.log(`[Database] MongoDB connected successfully to ${mongoose.connection.host}`);
  } catch (error) {
    console.warn(`[Database] MongoDB connection failed (${error.message}).`);
    console.warn(`[Database] Running in Fallback Resilient Store Mode for zero-friction local development.`);
    isMockMode = true;
    isConnected = true;
  }
}

export function getDatabaseMode() {
  return { isConnected, isMockMode };
}
