import type { AuctionStatus, ListingStatus, PlayerClass } from '../../domain/index.js';

export interface AuctionDTO {
  id: string;
  name: string;
  auctionDate: string;
  status: AuctionStatus;
  createdBy: string;
  createdAt: string;
}

export interface AuctionWithStatsDTO extends AuctionDTO {
  totalListings: number;
  soldCount: number;
  unsoldCount: number;
  totalRevenue: number;
}

export interface AuctionListingDTO {
  id: string;
  auctionId: string;
  playerId: string;
  playerClass: PlayerClass;
  basePrice: number;
  reservePrice?: number;
  status: ListingStatus;
  winningBidId?: string;
  listedAt: string;
}

export interface ListingWithDetailsDTO extends AuctionListingDTO {
  playerName: string;
  currentHighestBid?: number;
  bidCount: number;
}

export interface BidDTO {
  id: string;
  auctionListingId: string;
  teamId: string;
  placedBy: string;
  amount: number;
  placedAt: string;
  isWinning: boolean;
}

export interface TeamDTO {
  id: string;
  name: string;
  budgetTotal: number;
  budgetRemaining: number;
  ownerUserId: string;
  createdAt: string;
}

export interface TeamWithStatsDTO extends TeamDTO {
  acquiredPlayersCount: number;
  totalSpent: number;
}

export interface CreateAuctionDTO {
  name: string;
  auctionDate: Date;
}

export interface CreateListingDTO {
  auctionId: string;
  playerId: string;
  basePrice: number;
  reservePrice?: number;
}

export interface CreateBidDTO {
  auctionListingId: string;
  teamId: string;
  amount: number;
}

export interface CreateTeamDTO {
  name: string;
  budgetTotal: number;
  ownerUserId: string;
}
