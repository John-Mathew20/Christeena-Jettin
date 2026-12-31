import app from './app.js';
import { ENV } from './config/env.js';
import { connectDB } from './config/db.js';

const PORT = ENV.PORT || 5000;

async function startServer() {
  await connectDB();

  const server = app.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(` ✨ Christeena & Jettin Nuptial API Active`);
    console.log(` 🌐 Server URL: http://localhost:${PORT}`);
    console.log(` 🔒 Environment: ${ENV.NODE_ENV}`);
    console.log(` 💍 Couple: Christeena & Jettin (#ChristeenaAndJettin2026)`);
    console.log(`====================================================`);
  });

  // Graceful shutdown
  const shutdown = () => {
    console.log('\n[Server] Gracefully shutting down...');
    server.close(() => {
      console.log('[Server] Closed remaining connections.');
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startServer();
