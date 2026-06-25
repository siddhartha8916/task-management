import type { TaskStatus } from '@/generated/prisma/client';

// Task entity as returned by the API (no internal fields exposed)
export interface TaskDto {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateTaskPayload {
  title: string;
  description?: string;
  status?: TaskStatus;
}

export interface UpdateTaskPayload {
  title?: string;
  description?: string;
  status?: TaskStatus;
}

export interface TaskQuery {
  status?: TaskStatus;
  sort?: 'newest' | 'oldest' | 'updated';
  search?: string;
  page?: number;
  limit?: number;
}

export interface PaginatedTasks {
  tasks: TaskDto[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface TaskStats {
  total: number;
  pending: number;
  inProgress: number;
  completed: number;
  recentTasks: TaskDto[];
}
