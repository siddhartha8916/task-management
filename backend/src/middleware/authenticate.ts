import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '@/config/env';
import { sendError } from '@/utils/response';
import type { AuthenticatedUser } from '@/types/auth';

/**
 * Verifies the JWT from the Authorization header.
 * Attaches the decoded user payload to req.user on success.
 */
export function authenticate(req: Request, res: Response, next: NextFunction): void {
  let token = req.cookies?.token;

  if (!token) {
    const authHeader = req.headers['authorization'];
    if (authHeader != null && authHeader.startsWith('Bearer ')) {
      token = authHeader.slice(7);
    }
  }

  if (!token) {
    sendError(res, 401, 'UNAUTHORIZED', 'Authentication token is required');
    return;
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as AuthenticatedUser;
    req.user = decoded;
    next();
  } catch (err) {
    console.error('JWT verification failed for token:', token, err);
    sendError(res, 401, 'UNAUTHORIZED', 'Invalid or expired token');
  }
}
