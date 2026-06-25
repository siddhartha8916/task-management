import { beforeAll, afterAll } from 'vitest';
import { prisma } from '@/lib/prismaClient';

// Ensure test env is loaded before any test suite runs
beforeAll(async () => {
  // Verify test database is reachable
  await prisma.$connect();
});

afterAll(async () => {
  await prisma.$disconnect();
});
