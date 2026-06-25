// routes/index.ts — barrel export (populated in Phase 4)
import type { Router } from 'express';
import { Router as ExpressRouter } from 'express';

const router: Router = ExpressRouter();

// Health check — used by Docker healthcheck and CI
router.get('/health', (_req, res) => {
  res.status(200).json({ success: true, data: { status: 'ok', timestamp: new Date().toISOString() } });
});

export { router as apiRouter };
