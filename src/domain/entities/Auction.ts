import { AuctionStatus, ListingStatus, PlayerClass } from '../enums/index.js';

/**
 * Auction entity interface
 * Represents an auction event
 */
export interface Auction {
  id: string;
  name: string;
  auctionDate: Date;
  status: AuctionStatus;
  createdBy: string;  // Admin User ID
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Input for creating an auction
 */
export interface CreateAuctionInput {
  name: string;
  auctionDate: Date;
}

/**
 * Input for updating an auction
 */
export interface UpdateAuctionInput {
  name?: string;
  auctionDate?: Date;
  status?: AuctionStatus;
}

/**
 * Auction listing entity
 * Represents a player listed in an auction
 */
export interface AuctionListing {
  id: string;
  auctionId: string;
  playerId: string;
  playerClass: PlayerClass;  // Snapshot at listing time
  basePrice: number;
  reservePrice?: number;
  status: ListingStatus;
  winningBidId?: string;
  listedAt: Date;
  updatedAt: Date;
}

/**
 * Input for creating a listing
 */
export interface CreateListingInput {
  auctionId: string;
  playerId: string;
  basePrice: number;
  reservePrice?: number;
}

/**
 * Input for updating a listing
 */
export interface UpdateListingInput {
  status?: ListingStatus;
  winningBidId?: string;
}

/**
 * Bid entity
 * Represents a bid placed on a listing
 */
export interface Bid {
  id: string;
  auctionListingId: string;
  teamId: string;
  placedBy: string;  // User ID
  amount: number;
  placedAt: Date;
  isWinning: boolean;
}

/**
 * Input for placing a bid
 */
export interface CreateBidInput {
  auctionListingId: string;
  teamId: string;
  amount: number;
}

/**
 * Listing with player and bid details
 */
export interface ListingWithDetails extends AuctionListing {
  playerName: string;
  currentHighestBid?: number;
  bidCount: number;
}

/**
 * Auction with listings count
 */
export interface AuctionWithStats extends Auction {
  totalListings: number;
  soldCount: number;
  unsoldCount: number;
  totalRevenue: number;
}
