import { AuctionStatus, ListingStatus, PlayerClass } from '../enums/index.js';
import type { Auction, AuctionListing, Bid, Team } from '../entities/index.js';
import { AUCTION } from '../../shared/constants.js';

/**
 * Validates if a bid can be placed
 */
export function validateBid(
  listing: AuctionListing,
  auction: Auction,
  team: Team,
  bidAmount: number,
  currentHighestBid: number | undefined
): { valid: boolean; reason?: string } {
  // Check auction is in progress
  if (auction.status !== AuctionStatus.IN_PROGRESS) {
    return {
      valid: false,
      reason: 'Auction is not currently in progress',
    };
  }
  
  // Check listing is active
  if (listing.status !== ListingStatus.ACTIVE) {
    return {
      valid: false,
      reason: 'This listing is not currently active for bidding',
    };
  }
  
  // Check team has sufficient budget
  if (bidAmount > team.budgetRemaining) {
    return {
      valid: false,
      reason: `Insufficient budget. Available: ${team.budgetRemaining}, Bid: ${bidAmount}`,
    };
  }
  
  // Check bid meets minimum (base price or increment over current)
  const minimumBid = currentHighestBid
    ? currentHighestBid * (1 + AUCTION.MIN_BID_INCREMENT_PERCENTAGE / 100)
    : listing.basePrice;
  
  if (bidAmount < minimumBid) {
    return {
      valid: false,
      reason: `Bid must be at least ${minimumBid}`,
    };
  }
  
  return { valid: true };
}

/**
 * Gets the base price for a player class
 */
export function getBasePrice(playerClass: PlayerClass): number {
  return AUCTION.DEFAULT_BASE_PRICE[playerClass];
}

/**
 * Calculates minimum next bid amount
 */
export function calculateMinimumBid(
  basePrice: number,
  currentHighestBid: number | undefined
): number {
  if (currentHighestBid === undefined) {
    return basePrice;
  }
  return currentHighestBid * (1 + AUCTION.MIN_BID_INCREMENT_PERCENTAGE / 100);
}

/**
 * Validates auction status transition
 */
export function validateAuctionStatusTransition(
  currentStatus: AuctionStatus,
  newStatus: AuctionStatus
): { valid: boolean; reason?: string } {
  const allowedTransitions: Record<AuctionStatus, AuctionStatus[]> = {
    [AuctionStatus.DRAFT]: [AuctionStatus.OPEN, AuctionStatus.CANCELLED],
    [AuctionStatus.OPEN]: [AuctionStatus.IN_PROGRESS, AuctionStatus.CANCELLED],
    [AuctionStatus.IN_PROGRESS]: [AuctionStatus.COMPLETED, AuctionStatus.CANCELLED],
    [AuctionStatus.COMPLETED]: [],  // Terminal state
    [AuctionStatus.CANCELLED]: [],  // Terminal state
  };
  
  if (!allowedTransitions[currentStatus].includes(newStatus)) {
    return {
      valid: false,
      reason: `Cannot transition from ${currentStatus} to ${newStatus}`,
    };
  }
  
  return { valid: true };
}

/**
 * Validates listing status transition
 */
export function validateListingStatusTransition(
  currentStatus: ListingStatus,
  newStatus: ListingStatus
): { valid: boolean; reason?: string } {
  const allowedTransitions: Record<ListingStatus, ListingStatus[]> = {
    [ListingStatus.PENDING]: [ListingStatus.ACTIVE, ListingStatus.WITHDRAWN],
    [ListingStatus.ACTIVE]: [ListingStatus.SOLD, ListingStatus.UNSOLD, ListingStatus.WITHDRAWN],
    [ListingStatus.SOLD]: [],  // Terminal state
    [ListingStatus.UNSOLD]: [],  // Terminal state
    [ListingStatus.WITHDRAWN]: [],  // Terminal state
  };
  
  if (!allowedTransitions[currentStatus].includes(newStatus)) {
    return {
      valid: false,
      reason: `Cannot transition from ${currentStatus} to ${newStatus}`,
    };
  }
  
  return { valid: true };
}

/**
 * Determines the winning bid for a listing
 */
export function determineWinningBid(
  bids: Bid[],
  reservePrice: number | undefined
): Bid | null {
  if (bids.length === 0) {
    return null;
  }
  
  // Sort by amount descending
  const sortedBids = [...bids].sort((a, b) => b.amount - a.amount);
  const highestBid = sortedBids[0];
  
  // Check reserve price if set
  if (reservePrice !== undefined && highestBid.amount < reservePrice) {
    return null;
  }
  
  return highestBid;
}
