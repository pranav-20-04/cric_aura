import { Router, Request, Response, NextFunction } from 'express';
import { ClassificationService } from '../../application/services/index.js';
import { authenticate, requireRole, ensureSelfOrAdmin, validateBody } from '../middleware/index.js';
import { createClassificationSchema } from '../validation/index.js';
import { Role } from '../../domain/index.js';
import { HTTP_STATUS } from '../../shared/constants.js';

const router = Router();
const classificationService = new ClassificationService();

// All classification routes require authentication
router.use(authenticate);

/**
 * GET /classifications/distribution
 * Get class distribution statistics
 */
router.get(
  '/distribution',
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const distribution = await classificationService.getClassDistribution();
      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: distribution,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /classifications/player/:playerId
 * Get current classification for a player
 */
router.get(
  '/player/:playerId',
  ensureSelfOrAdmin('playerId'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const classification = await classificationService.getCurrentClassification(req.params.playerId);
      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: classification,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /classifications/player/:playerId/history
 * Get classification history for a player
 */
router.get(
  '/player/:playerId/history',
  ensureSelfOrAdmin('playerId'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const history = await classificationService.getClassificationHistory(req.params.playerId);
      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: history,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * POST /classifications
 * Create a classification decision (ADMIN only)
 */
router.post(
  '/',
  requireRole(Role.ADMIN),
  validateBody(createClassificationSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const classification = await classificationService.createClassification(
        req.body,
        req.user!.id
      );
      res.status(HTTP_STATUS.CREATED).json({
        success: true,
        data: classification,
      });
    } catch (error) {
      next(error);
    }
  }
);

export { router as classificationRouter };
