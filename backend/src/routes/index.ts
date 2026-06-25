// routes/index.ts — barrel export (populated in Phase 4)
import type { Router } from 'express';
import { Router as ExpressRouter } from 'express';

import { authRouter } from './authRoutes';
import { taskRouter } from './taskRoutes';

const router: Router = ExpressRouter();

// Health check — used by Docker healthcheck and CI
router.get('/health', (_req, res) => {
  res.status(200).json({ success: true, data: { status: 'ok', timestamp: new Date().toISOString() } });
});

router.use('/auth', authRouter);
router.use('/tasks', taskRouter);

export { router as apiRouter };
