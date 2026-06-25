import type { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { AuthService } from '@/services/authService';
import { sendSuccess, sendError } from '@/utils/response';

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string(),
});

export const authController = {
  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const data = registerSchema.parse(req.body);
      const result = await AuthService.register(data);
      sendSuccess(res, result, 201);
    } catch (error) {
      next(error);
    }
  },

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      console.log('Login attempt for:', req.body.email);
      const data = loginSchema.parse(req.body);
      const result = await AuthService.login(data);
      console.log('Login successful for:', data.email);
      sendSuccess(res, result, 200);
    } catch (error) {
      console.error('Login error:', error);
      if (error instanceof Error && error.message === 'INVALID_CREDENTIALS') {
        sendError(res, 401, 'UNAUTHORIZED', 'Invalid email or password');
      } else {
        next(error);
      }
    }
  },

  async getMe(req: Request, res: Response, next: NextFunction) {
    try {
      // req.user is set by authenticate middleware
      if (!req.user) {
        sendError(res, 401, 'UNAUTHORIZED', 'Not authenticated');
        return;
      }
      const user = await AuthService.getProfile(req.user.id);
      sendSuccess(res, user, 200);
    } catch (error) {
      next(error);
    }
  },
};
