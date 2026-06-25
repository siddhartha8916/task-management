import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '@/app';
import { prisma } from '@/lib/prismaClient';

const app = createApp();

describe('Tasks API', () => {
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
  });

  describe('POST /api/v1/tasks', () => {
    it('should create a task successfully', async () => {
      const response = await request(app)
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'New Task', description: 'Task desc', status: 'PENDING' });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe('New Task');
      expect(response.body.data.status).toBe('PENDING');

      const taskInDb = await prisma.task.findUnique({
        where: { id: response.body.data.id },
      });
      expect(taskInDb?.userId).toBe(userId);
    });

    it('should return 401 when not authenticated', async () => {
      const response = await request(app)
        .post('/api/v1/tasks')
        .send({ title: 'New Task' });

      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/v1/tasks', () => {
    beforeEach(async () => {
      await prisma.task.createMany({
        data: [
          { title: 'Task 1', status: 'PENDING', userId },
          { title: 'Task 2', status: 'IN_PROGRESS', userId },
          { title: 'Task 3', status: 'COMPLETED', userId },
        ],
      });
    });

    it('should retrieve all tasks for the user', async () => {
      const response = await request(app)
        .get('/api/v1/tasks')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.tasks).toHaveLength(3);
    });

    it('should filter tasks by status', async () => {
      const response = await request(app)
        .get('/api/v1/tasks?status=PENDING')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.data.tasks).toHaveLength(1);
      expect(response.body.data.tasks[0].title).toBe('Task 1');
    });

    it('should paginate results', async () => {
      const response = await request(app)
        .get('/api/v1/tasks?limit=2&page=1')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.data.tasks).toHaveLength(2);
      expect(response.body.data.pagination.total).toBe(3);
    });
  });

  describe('PATCH /api/v1/tasks/:id', () => {
    let taskId: string;

    beforeEach(async () => {
      const task = await prisma.task.create({
        data: { title: 'To update', userId },
      });
      taskId = task.id;
    });

    it('should update task status', async () => {
      const response = await request(app)
        .patch(`/api/v1/tasks/${taskId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ status: 'COMPLETED' });

      expect(response.status).toBe(200);
      expect(response.body.data.status).toBe('COMPLETED');
    });

    it('should return 404 for non-existent task', async () => {
      const response = await request(app)
        .patch(`/api/v1/tasks/uuid-not-exist`)
        .set('Authorization', `Bearer ${token}`)
        .send({ status: 'COMPLETED' });

      expect(response.status).toBe(404);
    });
  });

  describe('DELETE /api/v1/tasks/:id', () => {
    let taskId: string;

    beforeEach(async () => {
      const task = await prisma.task.create({
        data: { title: 'To delete', userId },
      });
      taskId = task.id;
    });

    it('should delete a task', async () => {
      const response = await request(app)
        .delete(`/api/v1/tasks/${taskId}`)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(204);

      const check = await prisma.task.findUnique({ where: { id: taskId } });
      expect(check).toBeNull();
    });
  });
});
