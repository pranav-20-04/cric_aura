import { Types } from 'mongoose';
import {
  AuctionRepository,
  ClassificationRepository,
  PlayerRepository,
  TeamRepository,
} from '../../infrastructure/database/repositories/index.js';
import { auditLogger } from '../../infrastructure/audit/index.js';
import { NotFoundError, BusinessRuleError, ForbiddenError } from '../../shared/errors/index.js';
import {
  AuctionStatus,
  ListingStatus,
  validateAuctionStatusTransition,
  validateBid,
  determineWinningBid,
  getBasePrice,
} from '../../domain/index.js';
import type {
  AuctionDTO,
  AuctionWithStatsDTO,
  AuctionListingDTO,
  ListingWithDetailsDTO,
  BidDTO,
  TeamDTO,
  CreateAuctionDTO,
  CreateListingDTO,
  CreateBidDTO,
  CreateTeamDTO,
} from '../dto/index.js';

export class AuctionService {
  private auctionRepository: AuctionRepository;
  private classificationRepository: ClassificationRepository;
  private playerRepository: PlayerRepository;
  private teamRepository: TeamRepository;

  constructor() {
    this.auctionRepository = new AuctionRepository();
    this.classificationRepository = new ClassificationRepository();
    this.playerRepository = new PlayerRepository();
    this.teamRepository = new TeamRepository();
  }

  // Team management
  async createTeam(input: CreateTeamDTO, createdBy: string): Promise<TeamDTO> {
    if (await this.teamRepository.nameExists(input.name)) {
      throw new BusinessRuleError(`Team name "${input.name}" already exists`);
    }

    const team = await this.teamRepository.create({
      name: input.name,
      budgetTotal: input.budgetTotal,
      budgetRemaining: input.budgetTotal,
      ownerUserId: new Types.ObjectId(input.ownerUserId),
    });

    await auditLogger.log({
      userId: createdBy,
      entityType: 'Team',
      entityId: team._id.toString(),
      action: 'CREATE',
      newValue: { name: input.name, budgetTotal: input.budgetTotal },
    });

    return this.toTeamDTO(team);
  }

  async getTeamById(teamId: string): Promise<TeamDTO> {
    const team = await this.teamRepository.findByIdOrThrow(teamId, 'Team');
    return this.toTeamDTO(team);
  }

  async listTeams(): Promise<TeamDTO[]> {
    const teams = await this.teamRepository.findMany({});
    return teams.map(t => this.toTeamDTO(t));
  }

  // Auction management
  async createAuction(input: CreateAuctionDTO, createdBy: string): Promise<AuctionDTO> {
    const auction = await this.auctionRepository.create({
      name: input.name,
      auctionDate: input.auctionDate,
      status: AuctionStatus.DRAFT,
      createdBy: new Types.ObjectId(createdBy),
    });

    await auditLogger.log({
      userId: createdBy,
      entityType: 'Auction',
      entityId: auction._id.toString(),
      action: 'CREATE',
      newValue: { name: input.name, auctionDate: input.auctionDate },
    });

    return this.toAuctionDTO(auction);
  }

  async getAuctionById(auctionId: string): Promise<AuctionWithStatsDTO> {
    const auction = await this.auctionRepository.findByIdOrThrow(auctionId, 'Auction');
    const stats = await this.auctionRepository.getAuctionStats(auctionId);

    return {
      ...this.toAuctionDTO(auction),
      totalListings: stats.totalListings,
      soldCount: stats.sold,
      unsoldCount: stats.unsold,
      totalRevenue: stats.totalRevenue,
    };
  }

  async listAuctions(): Promise<AuctionDTO[]> {
    const auctions = await this.auctionRepository.findMany({}, { sort: { auctionDate: -1 } });
    return auctions.map(a => this.toAuctionDTO(a));
  }

  async updateAuctionStatus(
    auctionId: string,
    newStatus: AuctionStatus,
    updatedBy: string
  ): Promise<AuctionDTO> {
    const auction = await this.auctionRepository.findByIdOrThrow(auctionId, 'Auction');

    const validation = validateAuctionStatusTransition(auction.status, newStatus);
    if (!validation.valid) {
      throw new BusinessRuleError(validation.reason!);
    }

    const updated = await this.auctionRepository.updateStatus(auctionId, newStatus);
    if (!updated) {
      throw new NotFoundError('Auction', auctionId);
    }

    await auditLogger.log({
      userId: updatedBy,
      entityType: 'Auction',
      entityId: auctionId,
      action: 'STATUS_CHANGE',
      oldValue: { status: auction.status },
      newValue: { status: newStatus },
    });

    return this.toAuctionDTO(updated);
  }

  // Listing management
  async createListing(input: CreateListingDTO, createdBy: string): Promise<AuctionListingDTO> {
    // Verify auction exists and is open
    const auction = await this.auctionRepository.findByIdOrThrow(input.auctionId, 'Auction');
    if (auction.status !== AuctionStatus.OPEN) {
      throw new BusinessRuleError('Listings can only be added to open auctions');
    }

    // Verify player exists and is classified
    await this.playerRepository.findByIdOrThrow(input.playerId, 'Player');
    const classification = await this.classificationRepository.findCurrentForPlayer(input.playerId);
    if (!classification) {
      throw new BusinessRuleError('Player must be classified before listing in auction');
    }

    // Check if player is already listed
    if (await this.auctionRepository.isPlayerListedInAuction(input.auctionId, input.playerId)) {
      throw new BusinessRuleError('Player is already listed in this auction');
    }

    const listing = await this.auctionRepository.createListing({
      auctionId: new Types.ObjectId(input.auctionId),
      playerId: new Types.ObjectId(input.playerId),
      playerClass: classification.finalClass,
      basePrice: input.basePrice || getBasePrice(classification.finalClass),
      reservePrice: input.reservePrice,
      status: ListingStatus.PENDING,
    });

    await auditLogger.log({
      userId: createdBy,
      entityType: 'AuctionListing',
      entityId: listing._id.toString(),
      action: 'CREATE',
      newValue: { auctionId: input.auctionId, playerId: input.playerId },
    });

    return this.toListingDTO(listing);
  }

  async getListingsForAuction(auctionId: string): Promise<ListingWithDetailsDTO[]> {
    const listings = await this.auctionRepository.findListingsForAuction(auctionId);
    
    const result: ListingWithDetailsDTO[] = [];
    for (const listing of listings) {
      const player = await this.playerRepository.findById(listing.playerId.toString());
      const bids = await this.auctionRepository.findBidsForListing(listing._id.toString());
      const highestBid = bids.length > 0 ? bids[0].amount : undefined;

      result.push({
        ...this.toListingDTO(listing),
        playerName: player?.fullName || 'Unknown',
        currentHighestBid: highestBid,
        bidCount: bids.length,
      });
    }

    return result;
  }

  async activateListing(listingId: string, activatedBy: string): Promise<AuctionListingDTO> {
    const listing = await this.auctionRepository.findListingById(listingId);
    if (!listing) {
      throw new NotFoundError('AuctionListing', listingId);
    }

    if (listing.status !== ListingStatus.PENDING) {
      throw new BusinessRuleError('Only pending listings can be activated');
    }

    const updated = await this.auctionRepository.updateListingStatus(listingId, ListingStatus.ACTIVE);

    await auditLogger.log({
      userId: activatedBy,
      entityType: 'AuctionListing',
      entityId: listingId,
      action: 'ACTIVATE',
    });

    return this.toListingDTO(updated!);
  }

  async completeListing(listingId: string, completedBy: string): Promise<AuctionListingDTO> {
    const listing = await this.auctionRepository.findListingById(listingId);
    if (!listing) {
      throw new NotFoundError('AuctionListing', listingId);
    }

    if (listing.status !== ListingStatus.ACTIVE) {
      throw new BusinessRuleError('Only active listings can be completed');
    }

    const bids = await this.auctionRepository.findBidsForListing(listingId);
    const winningBid = determineWinningBid(
      bids.map(b => ({
        id: b._id.toString(),
        auctionListingId: b.auctionListingId.toString(),
        teamId: b.teamId.toString(),
        placedBy: b.placedBy.toString(),
        amount: b.amount,
        placedAt: b.placedAt,
        isWinning: b.isWinning,
      })),
      listing.reservePrice
    );

    let newStatus: ListingStatus;
    let winningBidId: string | undefined;

    if (winningBid) {
      newStatus = ListingStatus.SOLD;
      winningBidId = winningBid.id;

      // Mark bid as winning
      await this.auctionRepository.markBidAsWinning(winningBidId);

      // Deduct from team budget
      await this.teamRepository.deductFromBudget(winningBid.teamId, winningBid.amount);
    } else {
      newStatus = ListingStatus.UNSOLD;
    }

    const updated = await this.auctionRepository.updateListingStatus(
      listingId,
      newStatus,
      winningBidId
    );

    await auditLogger.log({
      userId: completedBy,
      entityType: 'AuctionListing',
      entityId: listingId,
      action: 'COMPLETE',
      newValue: { status: newStatus, winningBidId },
    });

    return this.toListingDTO(updated!);
  }

  // Bid management
  async placeBid(input: CreateBidDTO, placedBy: string): Promise<BidDTO> {
    const listing = await this.auctionRepository.findListingById(input.auctionListingId);
    if (!listing) {
      throw new NotFoundError('AuctionListing', input.auctionListingId);
    }

    const auction = await this.auctionRepository.findByIdOrThrow(
      listing.auctionId.toString(),
      'Auction'
    );

    const team = await this.teamRepository.findByIdOrThrow(input.teamId, 'Team');

    const highestBid = await this.auctionRepository.findHighestBidForListing(input.auctionListingId);

    const validation = validateBid(
      {
        id: listing._id.toString(),
        auctionId: listing.auctionId.toString(),
        playerId: listing.playerId.toString(),
        playerClass: listing.playerClass,
        basePrice: listing.basePrice,
        reservePrice: listing.reservePrice,
        status: listing.status,
        winningBidId: listing.winningBidId?.toString(),
        listedAt: listing.listedAt,
        updatedAt: listing.updatedAt,
      },
      {
        id: auction._id.toString(),
        name: auction.name,
        auctionDate: auction.auctionDate,
        status: auction.status,
        createdBy: auction.createdBy.toString(),
        createdAt: auction.createdAt,
        updatedAt: auction.updatedAt,
      },
      {
        id: team._id.toString(),
        name: team.name,
        budgetTotal: team.budgetTotal,
        budgetRemaining: team.budgetRemaining,
        ownerUserId: team.ownerUserId.toString(),
        createdAt: team.createdAt,
        updatedAt: team.updatedAt,
      },
      input.amount,
      highestBid?.amount
    );

    if (!validation.valid) {
      throw new BusinessRuleError(validation.reason!);
    }

    const bid = await this.auctionRepository.createBid({
      auctionListingId: new Types.ObjectId(input.auctionListingId),
      teamId: new Types.ObjectId(input.teamId),
      placedBy: new Types.ObjectId(placedBy),
      amount: input.amount,
      isWinning: false,
    });

    await auditLogger.log({
      userId: placedBy,
      entityType: 'Bid',
      entityId: bid._id.toString(),
      action: 'PLACE',
      newValue: { listingId: input.auctionListingId, teamId: input.teamId, amount: input.amount },
    });

    return this.toBidDTO(bid);
  }

  async getBidsForListing(listingId: string): Promise<BidDTO[]> {
    const bids = await this.auctionRepository.findBidsForListing(listingId);
    return bids.map(b => this.toBidDTO(b));
  }

  // DTO converters
  private toTeamDTO(team: {
    _id: { toString(): string };
    name: string;
    budgetTotal: number;
    budgetRemaining: number;
    ownerUserId: { toString(): string };
    createdAt: Date;
  }): TeamDTO {
    return {
      id: team._id.toString(),
      name: team.name,
      budgetTotal: team.budgetTotal,
      budgetRemaining: team.budgetRemaining,
      ownerUserId: team.ownerUserId.toString(),
      createdAt: team.createdAt.toISOString(),
    };
  }

  private toAuctionDTO(auction: {
    _id: { toString(): string };
    name: string;
    auctionDate: Date;
    status: AuctionStatus;
    createdBy: { toString(): string };
    createdAt: Date;
  }): AuctionDTO {
    return {
      id: auction._id.toString(),
      name: auction.name,
      auctionDate: auction.auctionDate.toISOString(),
      status: auction.status,
      createdBy: auction.createdBy.toString(),
      createdAt: auction.createdAt.toISOString(),
    };
  }

  private toListingDTO(listing: {
    _id: { toString(): string };
    auctionId: { toString(): string };
    playerId: { toString(): string };
    playerClass: import('../../domain/index.js').PlayerClass;
    basePrice: number;
    reservePrice?: number;
    status: ListingStatus;
    winningBidId?: { toString(): string };
    listedAt: Date;
  }): AuctionListingDTO {
    return {
      id: listing._id.toString(),
      auctionId: listing.auctionId.toString(),
      playerId: listing.playerId.toString(),
      playerClass: listing.playerClass,
      basePrice: listing.basePrice,
      reservePrice: listing.reservePrice,
      status: listing.status,
      winningBidId: listing.winningBidId?.toString(),
      listedAt: listing.listedAt.toISOString(),
    };
  }

  private toBidDTO(bid: {
    _id: { toString(): string };
    auctionListingId: { toString(): string };
    teamId: { toString(): string };
    placedBy: { toString(): string };
    amount: number;
    placedAt: Date;
    isWinning: boolean;
  }): BidDTO {
    return {
      id: bid._id.toString(),
      auctionListingId: bid.auctionListingId.toString(),
      teamId: bid.teamId.toString(),
      placedBy: bid.placedBy.toString(),
      amount: bid.amount,
      placedAt: bid.placedAt.toISOString(),
      isWinning: bid.isWinning,
    };
  }
}
