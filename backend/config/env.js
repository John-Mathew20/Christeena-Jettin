import dotenv from 'dotenv';
dotenv.config();

export const ENV = {
  PORT: process.env.PORT || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/wedding_platform',
  FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:5173',
  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME || '',
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY || '',
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET || '',
  JWT_SECRET: process.env.JWT_SECRET || 'wedding_jwt_secret_dev_key_2026',
  COOKIE_SECRET: process.env.COOKIE_SECRET || 'wedding_cookie_secret_dev_key_2026',
  ADMIN_EMAIL: process.env.ADMIN_EMAIL || 'admin@example.com',
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || 'AdminDemo2026!',
  GUEST_USERNAME: process.env.GUEST_USERNAME || 'demo.guest',
  GUEST_PASSCODE: process.env.GUEST_PASSCODE || 'GuestDemo2026!',
};

export const isProduction = ENV.NODE_ENV === 'production';
