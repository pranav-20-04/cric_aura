import { Router, Request, Response, NextFunction } from 'express';
import { AuctionService } from '../../application/services/index.js';
import { authenticate, requireRole, validateBody } from '../middleware/index.js';
import {
  createTeamSchema,
  createAuctionSchema,
  updateAuctionStatusSchema,
  createListingSchema,
  createBidSchema,
} from '../validation/index.js';
import { Role } from '../../domain/index.js';
import { HTTP_STATUS } from '../../shared/constants.js';

const router = Router();
const auctionService = new AuctionService();

// All auction routes require authentication
router.use(authenticate);

// ============= Team Routes =============

/**
 * GET /auctions/teams
 * List all teams
 */
router.get(
  '/teams',
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const teams = await auctionService.listTeams();
      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: teams,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /auctions/teams/:id
 * Get team by ID
 */
router.get(
  '/teams/:id',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const team = await auctionService.getTeamById(req.params.id);
      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: team,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * POST /auctions/teams
 * Create a team (ADMIN only)
 */
router.post(
  '/teams',
  requireRole(Role.ADMIN),
  validateBody(createTeamSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const team = await auctionService.createTeam(req.body, req.user!.id);
      res.status(HTTP_STATUS.CREATED).json({
        success: true,
        data: team,
      });
    } catch (error) {
      next(error);
    }
  }
);

// ============= Auction Routes =============

/**
 * GET /auctions
 * List all auctions
 */
router.get(
  '/',
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const auctions = await auctionService.listAuctions();
      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: auctions,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /auctions/:id
 * Get auction by ID with stats
 */
router.get(
  '/:id',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const auction = await auctionService.getAuctionById(req.params.id);
      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: auction,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * POST /auctions
 * Create an auction (ADMIN only)
 */
router.post(
  '/',
  requireRole(Role.ADMIN),
  validateBody(createAuctionSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const input = {
        ...req.body,
        auctionDate: new Date(req.body.auctionDate),
      };
      const auction = await auctionService.createAuction(input, req.user!.id);
      res.status(HTTP_STATUS.CREATED).json({
        success: true,
        data: auction,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * PATCH /auctions/:id/status
 * Update auction status (ADMIN only)
 */
router.patch(
  '/:id/status',
  requireRole(Role.ADMIN),
  validateBody(updateAuctionStatusSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const auction = await auctionService.updateAuctionStatus(
        req.params.id,
        req.body.status,
        req.user!.id
      );
      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: auction,
      });
    } catch (error) {
      next(error);
    }
  }
);

// ============= Listing Routes =============

/**
 * GET /auctions/:id/listings
 * Get all listings for an auction
 */
router.get(
  '/:id/listings',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const listings = await auctionService.getListingsForAuction(req.params.id);
      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: listings,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * POST /auctions/listings
 * Create a listing (ADMIN only)
 */
router.post(
  '/listings',
  requireRole(Role.ADMIN),
  validateBody(createListingSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const listing = await auctionService.createListing(req.body, req.user!.id);
      res.status(HTTP_STATUS.CREATED).json({
        success: true,
        data: listing,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * POST /auctions/listings/:id/activate
 * Activate a listing (ADMIN only)
 */
router.post(
  '/listings/:id/activate',
  requireRole(Role.ADMIN),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const listing = await auctionService.activateListing(req.params.id, req.user!.id);
      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: listing,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * POST /auctions/listings/:id/complete
 * Complete a listing (ADMIN only)
 */
router.post(
  '/listings/:id/complete',
  requireRole(Role.ADMIN),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const listing = await auctionService.completeListing(req.params.id, req.user!.id);
      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: listing,
      });
    } catch (error) {
      next(error);
    }
  }
);

// ============= Bid Routes =============

/**
 * GET /auctions/listings/:id/bids
 * Get bids for a listing
 */
router.get(
  '/listings/:id/bids',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const bids = await auctionService.getBidsForListing(req.params.id);
      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: bids,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * POST /auctions/bids
 * Place a bid (ADMIN only - on behalf of team)
 */
router.post(
  '/bids',
  requireRole(Role.ADMIN),
  validateBody(createBidSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const bid = await auctionService.placeBid(req.body, req.user!.id);
      res.status(HTTP_STATUS.CREATED).json({
        success: true,
        data: bid,
      });
    } catch (error) {
      next(error);
    }
  }
);

export { router as auctionRouter };
