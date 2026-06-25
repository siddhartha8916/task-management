import { apiClient } from '@/lib/axios';
import { tokenService } from '@/shared/services/tokenService';
import type { AuthResponse, LoginPayload, RegisterPayload, AuthUser } from '@/types';

export const authApi = {
  async login(payload: LoginPayload): Promise<AuthUser> {
    const { data } = await apiClient.post<AuthResponse>('/auth/login', payload);
    tokenService.setToken(data.token);
    tokenService.setUser(data.user);
    return data.user;
  },

  async register(payload: RegisterPayload): Promise<AuthUser> {
    const { data } = await apiClient.post<AuthResponse>('/auth/register', payload);
    tokenService.setToken(data.token);
    tokenService.setUser(data.user);
    return data.user;
  },

  async getMe(): Promise<AuthUser> {
    const { data } = await apiClient.get<{ data: AuthUser }>('/auth/me');
    return data.data;
  },

  logout(): void {
    tokenService.clear();
  },
};
