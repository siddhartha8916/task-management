import axios from 'axios';
import { API_BASE_URL } from '@/constants';
import { tokenService } from '@/shared/services/tokenService';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10_000,
  withCredentials: true,
});

// ── Request interceptor — attach JWT ─────────────────────────────────────────
apiClient.interceptors.request.use((config) => {
  // We no longer attach the Bearer token here since we use httpOnly cookies
  // which are automatically sent via withCredentials: true.
  return config;
});

// ── Response interceptor — handle 401 ────────────────────────────────────────
apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      const isAuthRoute = error.config?.url?.includes('/auth/login') || error.config?.url?.includes('/auth/register');
      if (!isAuthRoute) {
        // Clear stale auth and redirect to login (without importing router)
        tokenService.clear();
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  },
);
