import { apiClient } from '@/lib/axios';
import type {
  Task,
  TaskQuery,
  PaginatedTasks,
  TaskStats,
  CreateTaskPayload,
  UpdateTaskPayload,
  ApiSuccessResponse,
} from '@/types';

export const taskApi = {
  async getTasks(query: TaskQuery = {}): Promise<PaginatedTasks> {
    const { data } = await apiClient.get<ApiSuccessResponse<PaginatedTasks>>('/tasks', {
      params: query,
    });
    return data.data;
  },

  async getTaskStats(): Promise<TaskStats> {
    const { data } = await apiClient.get<ApiSuccessResponse<TaskStats>>('/tasks/stats');
    return data.data;
  },

  async getTask(id: string): Promise<Task> {
    const { data } = await apiClient.get<ApiSuccessResponse<Task>>(`/tasks/${id}`);
    return data.data;
  },

  async createTask(payload: CreateTaskPayload): Promise<Task> {
    const { data } = await apiClient.post<ApiSuccessResponse<Task>>('/tasks', payload);
    return data.data;
  },

  async updateTask(id: string, payload: UpdateTaskPayload): Promise<Task> {
    const { data } = await apiClient.patch<ApiSuccessResponse<Task>>(`/tasks/${id}`, payload);
    return data.data;
  },

  async deleteTask(id: string): Promise<void> {
    await apiClient.delete(`/tasks/${id}`);
  },
};
