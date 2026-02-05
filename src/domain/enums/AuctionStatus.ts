/**
 * Auction workflow states
 */
export enum AuctionStatus {
  DRAFT = 'DRAFT',           // Being set up
  OPEN = 'OPEN',             // Accepting listings
  IN_PROGRESS = 'IN_PROGRESS', // Bidding active
  COMPLETED = 'COMPLETED',   // Finished
  CANCELLED = 'CANCELLED',   // Aborted
}

export const AUCTION_STATUS_VALUES = Object.values(AuctionStatus);

export function isValidAuctionStatus(value: string): value is AuctionStatus {
  return AUCTION_STATUS_VALUES.includes(value as AuctionStatus);
}

/**
 * Auction listing states
 */
export enum ListingStatus {
  PENDING = 'PENDING',       // Not yet started
  ACTIVE = 'ACTIVE',         // Currently being bid on
  SOLD = 'SOLD',             // Successfully sold
  UNSOLD = 'UNSOLD',         // No winning bid
  WITHDRAWN = 'WITHDRAWN',   // Removed from auction
}

export const LISTING_STATUS_VALUES = Object.values(ListingStatus);

export function isValidListingStatus(value: string): value is ListingStatus {
  return LISTING_STATUS_VALUES.includes(value as ListingStatus);
}
