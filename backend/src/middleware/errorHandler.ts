import type { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/client';
import { sendError } from '@/utils/response';
import { env } from '@/config/env';

/**
 * Centralized error handler middleware.
 * Must be registered as the LAST middleware in app.ts.
 */
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  // Zod validation errors
  if (err instanceof ZodError) {
    const details = err.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
    sendError(res, 400, 'VALIDATION_ERROR', 'Validation failed', details);
    return;
  }

  // Prisma known request errors (unique constraint, not found, etc.)
  if (err instanceof PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      sendError(res, 409, 'CONFLICT', 'A record with that value already exists');
      return;
    }
    if (err.code === 'P2025') {
      sendError(res, 404, 'NOT_FOUND', 'Resource not found');
      return;
    }
  }

  // Log unexpected errors (never expose details to client)
  console.error('[ErrorHandler]', err);

  if (env.NODE_ENV === 'development' && err instanceof Error) {
    sendError(res, 500, 'INTERNAL_ERROR', err.message);
    return;
  }

  sendError(res, 500, 'INTERNAL_ERROR', 'An unexpected error occurred');
}

