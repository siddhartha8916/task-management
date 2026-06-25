import { prisma } from '@/lib/prismaClient';
import { Prisma } from '@/generated/prisma/client';
import type { TaskStatus } from '@/generated/prisma/client';

export class TaskService {
  static async getTasks(userId: string, options: { status?: string | undefined; search?: string | undefined; sort?: string | undefined; page?: number | undefined; limit?: number | undefined }) {
    const { status, search, sort = 'newest', page = 1, limit = 20 } = options;
    const skip = (page - 1) * limit;

    const where: Prisma.TaskWhereInput = {
      userId,
      ...(status ? { status: status as TaskStatus } : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: 'insensitive' } },
              { description: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    let orderBy: Prisma.TaskOrderByWithRelationInput = { createdAt: 'desc' };
    if (sort === 'oldest') orderBy = { createdAt: 'asc' };
    if (sort === 'updated') orderBy = { updatedAt: 'desc' };

    const [tasks, total] = await Promise.all([
      prisma.task.findMany({
        where,
        orderBy,
        skip,
        take: limit,
      }),
      prisma.task.count({ where }),
    ]);

    return {
      tasks,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  static async getTaskStats(userId: string) {
    const [total, pending, inProgress, completed, recentTasks] = await Promise.all([
      prisma.task.count({ where: { userId } }),
      prisma.task.count({ where: { userId, status: 'PENDING' } }),
      prisma.task.count({ where: { userId, status: 'IN_PROGRESS' } }),
      prisma.task.count({ where: { userId, status: 'COMPLETED' } }),
      prisma.task.findMany({
        where: { userId },
        orderBy: { updatedAt: 'desc' },
        take: 5,
      }),
    ]);

    return { total, pending, inProgress, completed, recentTasks };
  }

  static async getTaskById(userId: string, id: string) {
    const task = await prisma.task.findUnique({
      where: { id, userId },
    });
    if (!task) throw new Error('NOT_FOUND');
    return task;
  }

  static async createTask(userId: string, data: { title: string; description?: string | undefined; status?: string | undefined }) {
    return prisma.task.create({
      data: {
        userId,
        title: data.title,
        description: data.description || null,
        status: (data.status as TaskStatus) || 'PENDING',
      },
    });
  }

  static async updateTask(userId: string, id: string, data: { title?: string | undefined; description?: string | undefined; status?: string | undefined }) {
    const task = await prisma.task.findUnique({ where: { id, userId } });
    if (!task) throw new Error('NOT_FOUND');

    return prisma.task.update({
      where: { id },
      data: {
        ...(data.title && { title: data.title }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.status && { status: data.status as TaskStatus }),
      },
    });
  }

  static async deleteTask(userId: string, id: string) {
    const task = await prisma.task.findUnique({ where: { id, userId } });
    if (!task) throw new Error('NOT_FOUND');

    return prisma.task.delete({
      where: { id },
    });
  }
}
