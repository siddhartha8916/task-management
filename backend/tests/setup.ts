import { beforeAll, afterAll, beforeEach } from 'vitest';
import { prisma } from '@/lib/prismaClient';

// Ensure test env is loaded before any test suite runs
beforeAll(async () => {
  // Verify test database is reachable
  await prisma.$connect();
});

beforeEach(async () => {
  // Clear tables before every test
  await prisma.task.deleteMany();
  await prisma.user.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});
