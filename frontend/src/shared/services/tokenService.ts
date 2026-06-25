import { TOKEN_KEY, USER_KEY } from '@/constants';
import type { AuthUser } from '@/types';

/**
 * Manages JWT storage in localStorage.
 * Single source of truth for auth token operations.
 */
export const tokenService = {
  getUser(): AuthUser | null {
    const raw = localStorage.getItem(USER_KEY);
    if (raw == null) return null;
    try {
      return JSON.parse(raw) as AuthUser;
    } catch {
      return null;
    }
  },

  setUser(user: AuthUser): void {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },

  removeUser(): void {
    localStorage.removeItem(USER_KEY);
  },

  clear(): void {
    tokenService.removeUser();
  },

  isAuthenticated(): boolean {
    return tokenService.getUser() !== null;
  },
};
