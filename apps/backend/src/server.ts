import { createApp } from './app.js';
import { env } from './config/env.js';
import { initializeDatabase } from './db/init.js';

async function startServer() {
  try {
    await initializeDatabase();
    const app = createApp();
    app.listen(env.PORT, () => {
      console.log(`K.S.K Orthocare API listening on http://localhost:${env.PORT}`);
    });
  } catch (err) {
    console.error('Failed to start backend server:', err);
    process.exit(1);
  }
}

startServer();
