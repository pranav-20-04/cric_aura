import { z } from 'zod';
import {
  PlayerType,
  BattingStyle,
  BowlingStyle,
  PlayerClass,
  Role,
  AuctionStatus,
  ListingStatus,
} from '../../domain/index.js';

// Common schemas
export const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ObjectId format');

export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
});

// Auth schemas
export const loginSchema = z.object({
  email: z.string().email('Invalid email format').optional(),
  phoneNumber: z.string().min(10, 'Invalid phone number').optional(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
}).refine(data => data.email || data.phoneNumber, {
  message: 'Email or phone number is required',
  path: ['email', 'phoneNumber'],
});

export const registerSchema = z.object({
  email: z.string().email('Invalid email format').optional(),
  phoneNumber: z.string().min(10, 'Invalid phone number').optional(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  role: z.nativeEnum(Role),
}).refine(data => data.email || data.phoneNumber, {
  message: 'Email or phone number is required',
  path: ['email', 'phoneNumber'],
});

// Player schemas
export const createPlayerSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  dateOfBirth: z.string().datetime(),
  playerType: z.nativeEnum(PlayerType),
  battingStyle: z.nativeEnum(BattingStyle),
  bowlingStyle: z.nativeEnum(BowlingStyle),
  contactPhone: z.string().optional(),
  contactEmail: z.string().email().optional(),
});

export const updatePlayerSchema = z.object({
  fullName: z.string().min(2).optional(),
  dateOfBirth: z.string().datetime().optional(),
  playerType: z.nativeEnum(PlayerType).optional(),
  battingStyle: z.nativeEnum(BattingStyle).optional(),
  bowlingStyle: z.nativeEnum(BowlingStyle).optional(),
  contactPhone: z.string().optional(),
  contactEmail: z.string().email().optional(),
  isActive: z.boolean().optional(),
});

// Trial schemas
export const createTrialSessionSchema = z.object({
  playerId: objectIdSchema,
  trialDate: z.string().datetime(),
  venue: z.string().min(2, 'Venue must be at least 2 characters'),
  notes: z.string().optional(),
});

export const createBattingRecordSchema = z.object({
  ballsFaced: z.number().int().nonnegative(),
  runsScored: z.number().int().nonnegative(),
  fours: z.number().int().nonnegative(),
  sixes: z.number().int().nonnegative(),
  isOut: z.boolean(),
  dismissalType: z.string().optional(),
});

export const createBowlingRecordSchema = z.object({
  oversBowled: z.number().nonnegative(),
  runsConceded: z.number().int().nonnegative(),
  wicketsTaken: z.number().int().nonnegative(),
  maidens: z.number().int().nonnegative(),
  wides: z.number().int().nonnegative(),
  noBalls: z.number().int().nonnegative(),
});

export const createFieldingRecordSchema = z.object({
  catchesTaken: z.number().int().nonnegative(),
  catchesDropped: z.number().int().nonnegative(),
  runOuts: z.number().int().nonnegative(),
  stumpings: z.number().int().nonnegative(),
});

// Classification schemas
export const createClassificationSchema = z.object({
  playerId: objectIdSchema,
  finalClass: z.nativeEnum(PlayerClass),
  justification: z.string().min(10, 'Justification must be at least 10 characters'),
  mlOutputId: objectIdSchema.optional(),
});

// Team schemas
export const createTeamSchema = z.object({
  name: z.string().min(2, 'Team name must be at least 2 characters'),
  budgetTotal: z.number().positive('Budget must be positive'),
  ownerUserId: objectIdSchema,
});

// Auction schemas
export const createAuctionSchema = z.object({
  name: z.string().min(2, 'Auction name must be at least 2 characters'),
  auctionDate: z.string().datetime(),
});

export const updateAuctionStatusSchema = z.object({
  status: z.nativeEnum(AuctionStatus),
});

export const createListingSchema = z.object({
  auctionId: objectIdSchema,
  playerId: objectIdSchema,
  basePrice: z.number().positive().optional(),
  reservePrice: z.number().positive().optional(),
});

export const createBidSchema = z.object({
  auctionListingId: objectIdSchema,
  teamId: objectIdSchema,
  amount: z.number().positive('Bid amount must be positive'),
});

// Type exports
export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type CreatePlayerInput = z.infer<typeof createPlayerSchema>;
export type UpdatePlayerInput = z.infer<typeof updatePlayerSchema>;
export type CreateTrialSessionInput = z.infer<typeof createTrialSessionSchema>;
export type CreateBattingRecordInput = z.infer<typeof createBattingRecordSchema>;
export type CreateBowlingRecordInput = z.infer<typeof createBowlingRecordSchema>;
export type CreateFieldingRecordInput = z.infer<typeof createFieldingRecordSchema>;
export type CreateClassificationInput = z.infer<typeof createClassificationSchema>;
export type CreateTeamInput = z.infer<typeof createTeamSchema>;
export type CreateAuctionInput = z.infer<typeof createAuctionSchema>;
export type UpdateAuctionStatusInput = z.infer<typeof updateAuctionStatusSchema>;
export type CreateListingInput = z.infer<typeof createListingSchema>;
export type CreateBidInput = z.infer<typeof createBidSchema>;
