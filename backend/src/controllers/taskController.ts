import type { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { TaskService } from '@/services/taskService';
import { sendSuccess, sendError } from '@/utils/response';

const taskQuerySchema = z.object({
  status: z.string().optional(),
  search: z.string().optional(),
  sort: z.enum(['newest', 'oldest', 'updated']).optional(),
  page: z.coerce.number().min(1).optional(),
  limit: z.coerce.number().min(1).max(100).optional(),
});

const createTaskSchema = z.object({
  title: z.string().min(1, 'Title is required').max(100),
  description: z.string().max(1000).optional(),
  status: z.enum(['PENDING', 'IN_PROGRESS', 'COMPLETED']).optional(),
});

const updateTaskSchema = z.object({
  title: z.string().min(1).max(100).optional(),
  description: z.string().max(1000).optional(),
  status: z.enum(['PENDING', 'IN_PROGRESS', 'COMPLETED']).optional(),
});

export const taskController = {
  async getTasks(req: Request, res: Response, next: NextFunction) {
    try {
      const query = taskQuerySchema.parse(req.query);
      const result = await TaskService.getTasks(req.user!.id, query);
      sendSuccess(res, result, 200);
    } catch (error) {
      next(error);
    }
  },

  async getTaskStats(req: Request, res: Response, next: NextFunction) {
    try {
      const stats = await TaskService.getTaskStats(req.user!.id);
      sendSuccess(res, stats, 200);
    } catch (error) {
      next(error);
    }
  },

  async getTask(req: Request, res: Response, next: NextFunction) {
    try {
      const task = await TaskService.getTaskById(req.user!.id, req.params['id'] as string);
      sendSuccess(res, task, 200);
    } catch (error) {
      if (error instanceof Error && error.message === 'NOT_FOUND') {
        sendError(res, 404, 'NOT_FOUND', 'Task not found');
      } else {
        next(error);
      }
    }
  },

  async createTask(req: Request, res: Response, next: NextFunction) {
    try {
      const data = createTaskSchema.parse(req.body);
      const task = await TaskService.createTask(req.user!.id, data);
      sendSuccess(res, task, 201);
    } catch (error) {
      next(error);
    }
  },

  async updateTask(req: Request, res: Response, next: NextFunction) {
    try {
      const data = updateTaskSchema.parse(req.body);
      const task = await TaskService.updateTask(req.user!.id, req.params['id'] as string, data);
      sendSuccess(res, task, 200);
    } catch (error) {
      if (error instanceof Error && error.message === 'NOT_FOUND') {
        sendError(res, 404, 'NOT_FOUND', 'Task not found');
      } else {
        next(error);
      }
    }
  },

  async deleteTask(req: Request, res: Response, next: NextFunction) {
    try {
      await TaskService.deleteTask(req.user!.id, req.params['id'] as string);
      // 204 No Content shouldn't have a body according to standard HTTP,
      // but sendSuccess sends a body. To be strictly conformant:
      res.status(204).end();
    } catch (error) {
      if (error instanceof Error && error.message === 'NOT_FOUND') {
        sendError(res, 404, 'NOT_FOUND', 'Task not found');
      } else {
        next(error);
      }
    }
  },
};
