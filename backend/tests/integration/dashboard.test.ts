import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '@/app';
import { prisma } from '@/lib/prismaClient';

const app = createApp();

describe('Dashboard Stats API', () => {
  const testUser = {
    name: 'Test User',
    email: 'test@example.com',
    password: 'password123',
  };

  let token: string;
  let userId: string;

  beforeEach(async () => {
    const res = await request(app).post('/api/v1/auth/register').send(testUser);
    token = res.body.data.token;
    userId = res.body.data.user.id;

    await prisma.task.createMany({
      data: [
        { title: 'Task 1', status: 'PENDING', userId },
        { title: 'Task 2', status: 'PENDING', userId },
        { title: 'Task 3', status: 'IN_PROGRESS', userId },
        { title: 'Task 4', status: 'COMPLETED', userId },
        { title: 'Task 5', status: 'COMPLETED', userId },
      ],
    });
  });

  describe('GET /api/v1/tasks/stats', () => {
    it('should aggregate task statistics correctly', async () => {
      const response = await request(app)
        .get('/api/v1/tasks/stats')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      
      const stats = response.body.data;
      expect(stats.total).toBe(5);
      expect(stats.pending).toBe(2);
      expect(stats.inProgress).toBe(1);
      expect(stats.completed).toBe(2);
      expect(stats.recentTasks).toHaveLength(5);
    });

    it('should return 401 when not authenticated', async () => {
      const response = await request(app).get('/api/v1/tasks/stats');
      expect(response.status).toBe(401);
    });
  });
});
