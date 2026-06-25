import { apiClient } from '@/lib/axios';
import { tokenService } from '@/shared/services/tokenService';
import type { AuthResponse, LoginPayload, RegisterPayload, AuthUser, ApiSuccessResponse } from '@/types';

export const authApi = {
  async login(payload: LoginPayload): Promise<AuthUser> {
    const { data } = await apiClient.post<ApiSuccessResponse<AuthResponse>>('/auth/login', payload);
    tokenService.setUser(data.data.user);
    return data.data.user;
  },

  async register(payload: RegisterPayload): Promise<AuthUser> {
    const { data } = await apiClient.post<ApiSuccessResponse<AuthResponse>>('/auth/register', payload);
    tokenService.setUser(data.data.user);
    return data.data.user;
  },

  async getMe(): Promise<AuthUser> {
    const { data } = await apiClient.get<ApiSuccessResponse<AuthUser>>('/auth/me');
    return data.data;
  },

  async logout(): Promise<void> {
    try {
      await apiClient.post('/auth/logout');
    } catch (e) {
      // Ignore network errors on logout
    }
    tokenService.clear();
  },
};
