import http from 'http';
import { Server } from 'socket.io';
import app from './app';
import { env } from './config/env';
import { connectDB } from './config/db';
import { setupSocketHandlers } from './sockets/handlers';
import { registerSyncJobs } from './jobs/tmdbSync';

async function main(): Promise<void> {
  await connectDB();

  const server = http.createServer(app);

  const io = new Server(server, {
    cors: {
      origin: env.SOCKET_CORS_ORIGIN,
      methods: ['GET', 'POST'],
      credentials: true,
    },
    pingTimeout: 60000,
    pingInterval: 25000,
  });

  setupSocketHandlers(io);

  registerSyncJobs();

  server.listen(env.PORT, () => {
    console.log(`🚀 MovieHub backend running on port ${env.PORT}`);
    console.log(`📡 Socket.IO ready`);
    console.log(`🎬 Environment: ${env.NODE_ENV}`);
  });

  process.on('SIGTERM', async () => {
    console.log('SIGTERM received, shutting down...');
    io.close();
    server.close();
    process.exit(0);
  });

  process.on('SIGINT', async () => {
    console.log('SIGINT received, shutting down...');
    io.close();
    server.close();
    process.exit(0);
  });
}

main().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
