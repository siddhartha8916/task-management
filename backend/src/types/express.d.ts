// Express type augmentation — adds `user` to the Request object
import type { AuthenticatedUser } from '@/types/auth';

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export {};
