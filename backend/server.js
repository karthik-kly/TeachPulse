import app from './app.js';
import env from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { startNewsScheduler, stopNewsScheduler } from './jobs/newsScheduler.js';

let server;

async function start() {
  try {
    await connectDatabase();
    server = app.listen(env.port, () => {
      console.log(`TechPulse API listening on port ${env.port} (${env.nodeEnv})`);
      startNewsScheduler();
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

async function shutdown(signal) {
  console.log(`${signal} received. Shutting down gracefully...`);
  stopNewsScheduler();
  if (server) {
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
}

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled promise rejection:', reason);
});

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

start();
