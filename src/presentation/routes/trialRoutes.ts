import { Router, Request, Response, NextFunction } from 'express';
import { TrialService } from '../../application/services/index.js';
import { authenticate, requireRole, ensureSelfOrAdmin, validateBody } from '../middleware/index.js';
import {
  createTrialSessionSchema,
  createBattingRecordSchema,
  createBowlingRecordSchema,
  createFieldingRecordSchema,
} from '../validation/index.js';
import { Role } from '../../domain/index.js';
import { HTTP_STATUS } from '../../shared/constants.js';
import { ForbiddenError } from '../../shared/errors/index.js';

const router = Router();
const trialService = new TrialService();

// All trial routes require authentication
router.use(authenticate);

/**
 * POST /trials
 * Create a new trial session (DQ or ADMIN only)
 */
router.post(
  '/',
  requireRole(Role.DQ, Role.ADMIN),
  validateBody(createTrialSessionSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const input = {
        ...req.body,
        trialDate: new Date(req.body.trialDate),
      };
      const session = await trialService.createTrialSession(input, req.user!.id);
      res.status(HTTP_STATUS.CREATED).json({
        success: true,
        data: session,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /trials/:id
 * Get trial session with all records
 */
router.get(
  '/:id',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      // For trials, we need to know the playerId of the session to check self-access.
      // However, we can also just allow GET by ID for now, or fetch the session first.
      // simpler: restrict /trials/player/:playerId
      const session = await trialService.getTrialSession(req.params.id);
      
      // RBAC check: if player, must match session.playerId
      if (req.user!.role === Role.PLAYER && req.user!.playerId !== session.playerId.toString()) {
        throw new ForbiddenError('Access denied. You can only view your own trials.');
      }

      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: session,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /trials/player/:playerId
 * Get all trials for a player
 */
router.get(
  '/player/:playerId',
  ensureSelfOrAdmin('playerId'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const sessions = await trialService.getTrialsForPlayer(req.params.playerId);
      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: sessions,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * POST /trials/:id/batting
 * Add batting record to trial session (DQ or ADMIN only)
 */
router.post(
  '/:id/batting',
  requireRole(Role.DQ, Role.ADMIN),
  validateBody(createBattingRecordSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const record = await trialService.addBattingRecord(
        req.params.id,
        req.body,
        req.user!.id
      );
      res.status(HTTP_STATUS.CREATED).json({
        success: true,
        data: record,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * POST /trials/:id/bowling
 * Add bowling record to trial session (DQ or ADMIN only)
 */
router.post(
  '/:id/bowling',
  requireRole(Role.DQ, Role.ADMIN),
  validateBody(createBowlingRecordSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const record = await trialService.addBowlingRecord(
        req.params.id,
        req.body,
        req.user!.id
      );
      res.status(HTTP_STATUS.CREATED).json({
        success: true,
        data: record,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * POST /trials/:id/fielding
 * Add fielding record to trial session (DQ or ADMIN only)
 */
router.post(
  '/:id/fielding',
  requireRole(Role.DQ, Role.ADMIN),
  validateBody(createFieldingRecordSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const record = await trialService.addFieldingRecord(
        req.params.id,
        req.body,
        req.user!.id
      );
      res.status(HTTP_STATUS.CREATED).json({
        success: true,
        data: record,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * POST /trials/:id/void
 * Void a trial session (ADMIN only)
 */
router.post(
  '/:id/void',
  requireRole(Role.ADMIN),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const session = await trialService.voidTrialSession(req.params.id, req.user!.id);
      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: session,
      });
    } catch (error) {
      next(error);
    }
  }
);

export { router as trialRouter };
