import { createApp } from '@/app';
import { env } from '@/config/env';
import { prisma } from '@/lib/prismaClient';

async function startServer(): Promise<void> {
  // Verify database connectivity before accepting traffic
  await prisma.$connect();
  console.info('✅ Database connected');

  const app = createApp();

  const server = app.listen(env.PORT, () => {
    console.info(`🚀 Server running on http://localhost:${env.PORT} [${env.NODE_ENV}]`);
  });

  // Graceful shutdown
  const shutdown = async (signal: string): Promise<void> => {
    console.info(`\n${signal} received — shutting down gracefully`);
    server.close(async () => {
      await prisma.$disconnect();
      console.info('✅ Database disconnected. Goodbye.');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => void shutdown('SIGTERM'));
  process.on('SIGINT', () => void shutdown('SIGINT'));
}

startServer().catch((error: unknown) => {
  console.error('❌ Failed to start server:', error);
  process.exit(1);
});
