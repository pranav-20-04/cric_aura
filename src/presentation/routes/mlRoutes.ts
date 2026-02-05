import { Router, Request, Response, NextFunction } from 'express';
import { ClassificationService } from '../../application/services/index.js';
import { authenticate, requireRole, validateBody } from '../middleware/index.js';
import { createClassificationSchema } from '../validation/index.js';
import { Role } from '../../domain/index.js';
import { HTTP_STATUS } from '../../shared/constants.js';

const router = Router();
const classificationService = new ClassificationService();

// All classification routes require authentication
router.use(authenticate);

/**
 * GET /ml/player/:playerId/suggest
 * Get ML classification suggestion for a player
 */
router.get(
  '/player/:playerId/suggest',
  requireRole(Role.ADMIN),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const suggestion = await classificationService.requestMLSuggestion(req.params.playerId);
      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: suggestion,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /ml/player/:playerId/metrics
 * Get derived metrics for a player
 */
router.get(
  '/player/:playerId/metrics',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const metrics = await classificationService.getDerivedMetrics(req.params.playerId);
      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: metrics,
      });
    } catch (error) {
      next(error);
    }
  }
);

export { router as mlRouter };
