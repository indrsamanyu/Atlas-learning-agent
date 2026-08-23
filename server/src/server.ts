import 'dotenv/config';
import { app } from './app';
import { env } from './config/env';
import { prisma } from './lib/prisma';

const startServer = async (): Promise<void> => {
  try {
    // Verify database connection before accepting traffic
    await prisma.$connect();
    console.log('✅ Database connected');

    const server = app.listen(env.PORT, () => {
      console.log(`\n🚀 Atlas API running at http://localhost:${env.PORT}`);
      console.log(`   Environment : ${env.NODE_ENV}`);
      console.log(`   API base    : http://localhost:${env.PORT}/api/v1\n`);
    });

    // Graceful shutdown — drain in-flight requests before exiting
    const shutdown = async (signal: string): Promise<void> => {
      console.log(`\n${signal} received. Shutting down gracefully...`);
      server.close(async () => {
        await prisma.$disconnect();
        console.log('✅ Database disconnected. Server closed.');
        process.exit(0);
      });
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  } catch (err) {
    console.error('❌ Failed to start server:', err);
    await prisma.$disconnect();
    process.exit(1);
  }
};

startServer();
