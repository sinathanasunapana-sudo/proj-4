import dotenv from 'dotenv';
import { createApp } from './app.js';
import connectDB from './config/db.js';

dotenv.config();

const PORT = process.env.PORT || 5000;

async function startServer() {
  await connectDB();
  const app = createApp();

  app.listen(PORT, () => {
    console.log(`BLOGSPACE API listening on port ${PORT}`);
  });
}

startServer();
