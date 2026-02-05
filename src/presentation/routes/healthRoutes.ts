import { Router, Response } from 'express';
import { getConnectionStatus } from '../../config/index.js';
import { MLClient } from '../../infrastructure/ml/index.js';

const router = Router();
const mlClient = new MLClient();

/**
 * GET /health
 * Basic health check
 */
router.get('/', (_req, res: Response) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

/**
 * GET /health/detailed
 * Detailed health check with dependency status
 */
router.get('/detailed', async (_req, res: Response) => {
  const dbStatus = getConnectionStatus();
  let mlStatus = false;

  try {
    mlStatus = await mlClient.healthCheck();
  } catch {
    mlStatus = false;
  }

  const allHealthy = dbStatus && mlStatus;

  res.status(allHealthy ? 200 : 503).json({
    status: allHealthy ? 'healthy' : 'degraded',
    timestamp: new Date().toISOString(),
    services: {
      database: dbStatus ? 'connected' : 'disconnected',
      mlService: mlStatus ? 'available' : 'unavailable',
    },
  });
});

export { router as healthRouter };
