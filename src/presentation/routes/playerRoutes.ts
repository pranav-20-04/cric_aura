import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { PlayerService } from '../../application/services/index.js';
import { authenticate, requireRole, validateBody, validateQuery } from '../middleware/index.js';
import { createPlayerSchema, updatePlayerSchema, paginationSchema, objectIdSchema } from '../validation/index.js';
import { Role, PlayerType } from '../../domain/index.js';
import { HTTP_STATUS } from '../../shared/constants.js';

const router = Router();
const playerService = new PlayerService();

// Public routes (Listing and Search)
router.get(
  '/',
  validateQuery(paginationSchema.extend({
    playerType: z.nativeEnum(PlayerType).optional(),
    isActive: z.coerce.boolean().optional(),
  })),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { page, limit, playerType, isActive } = req.query as unknown as {
        page: number;
        limit: number;
        playerType?: PlayerType;
        isActive?: boolean;
      };
      
      const result = await playerService.listPlayers(page, limit, { playerType, isActive });
      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
);

router.get(
  '/search',
  validateQuery(z.object({ q: z.string().min(2) })),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { q } = req.query as { q: string };
      const players = await playerService.searchPlayers(q);
      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: players,
      });
    } catch (error) {
      next(error);
    }
  }
);

// Dashboard stats (Public for now, or authenticated if needed)
router.get(
  '/dashboard-stats',
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const stats = await playerService.getDashboardStats();
      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /players/:id
 * Get player by ID
 */
router.get(
  '/:id',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const player = await playerService.getPlayerById(req.params.id);
      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: player,
      });
    } catch (error) {
      next(error);
    }
  }
);

// All other player routes require authentication
router.use(authenticate);

/**
 * GET /players/me
 * Get current player's profile
 */
router.get(
  '/me',
  requireRole(Role.PLAYER),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const player = await playerService.getPlayerByUserId(req.user!.id);
      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: player,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * PATCH /players/me
 * Update current player's profile
 */
router.patch(
  '/me',
  requireRole(Role.PLAYER),
  validateBody(updatePlayerSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const input = {
        ...req.body,
        dateOfBirth: req.body.dateOfBirth ? new Date(req.body.dateOfBirth) : undefined,
      };
      const player = await playerService.updatePlayerByUserId(req.user!.id, input as any, req.user!.id);
      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: player,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /players/stats
 * Get player count statistics
 */
router.get(
  '/stats',
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const stats = await playerService.getPlayerStats();
      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * POST /players
 * Create a new player (DQ or ADMIN or Self)
 */
router.post(
  '/',
  validateBody(createPlayerSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const input = {
        ...req.body,
        dateOfBirth: new Date(req.body.dateOfBirth),
      };
      
      const player = await playerService.createPlayer(input, req.user!.id);
      res.status(HTTP_STATUS.CREATED).json({
        success: true,
        data: player,
      });
    } catch (error) {
      next(error);
    }
  }
);

export { router as playerRouter };
