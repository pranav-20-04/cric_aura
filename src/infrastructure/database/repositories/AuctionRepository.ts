import { Types } from 'mongoose';
import {
  AuctionModel,
  IAuctionDocument,
  AuctionListingModel,
  IAuctionListingDocument,
  BidModel,
  IBidDocument,
} from '../models/index.js';
import { BaseRepository } from './BaseRepository.js';
import { AuctionStatus, ListingStatus } from '../../../domain/enums/index.js';

export class AuctionRepository extends BaseRepository<IAuctionDocument> {
  constructor() {
    super(AuctionModel);
  }

  async findByStatus(status: AuctionStatus): Promise<IAuctionDocument[]> {
    return this.model.find({ status }).sort({ auctionDate: 1 }).exec();
  }

  async findUpcoming(): Promise<IAuctionDocument[]> {
    return this.model
      .find({
        status: { $in: [AuctionStatus.DRAFT, AuctionStatus.OPEN] },
        auctionDate: { $gte: new Date() },
      })
      .sort({ auctionDate: 1 })
      .exec();
  }

  async updateStatus(
    auctionId: string,
    status: AuctionStatus
  ): Promise<IAuctionDocument | null> {
    return this.model.findByIdAndUpdate(
      auctionId,
      { status },
      { new: true }
    ).exec();
  }

  // Listings
  async createListing(data: Partial<IAuctionListingDocument>): Promise<IAuctionListingDocument> {
    const listing = new AuctionListingModel(data);
    return listing.save();
  }

  async findListingById(listingId: string): Promise<IAuctionListingDocument | null> {
    return AuctionListingModel.findById(listingId).exec();
  }

  async findListingsForAuction(auctionId: string): Promise<IAuctionListingDocument[]> {
    return AuctionListingModel.find({
      auctionId: new Types.ObjectId(auctionId),
    }).exec();
  }

  async findListingsByStatus(
    auctionId: string,
    status: ListingStatus
  ): Promise<IAuctionListingDocument[]> {
    return AuctionListingModel.find({
      auctionId: new Types.ObjectId(auctionId),
      status,
    }).exec();
  }

  async updateListingStatus(
    listingId: string,
    status: ListingStatus,
    winningBidId?: string
  ): Promise<IAuctionListingDocument | null> {
    const update: Record<string, unknown> = { status };
    if (winningBidId) {
      update.winningBidId = new Types.ObjectId(winningBidId);
    }
    return AuctionListingModel.findByIdAndUpdate(listingId, update, { new: true }).exec();
  }

  async isPlayerListedInAuction(auctionId: string, playerId: string): Promise<boolean> {
    const listing = await AuctionListingModel.findOne({
      auctionId: new Types.ObjectId(auctionId),
      playerId: new Types.ObjectId(playerId),
    }).exec();
    return listing !== null;
  }

  // Bids
  async createBid(data: Partial<IBidDocument>): Promise<IBidDocument> {
    const bid = new BidModel(data);
    return bid.save();
  }

  async findBidsForListing(listingId: string): Promise<IBidDocument[]> {
    return BidModel.find({
      auctionListingId: new Types.ObjectId(listingId),
    })
      .sort({ amount: -1, placedAt: 1 })
      .exec();
  }

  async findHighestBidForListing(listingId: string): Promise<IBidDocument | null> {
    return BidModel.findOne({
      auctionListingId: new Types.ObjectId(listingId),
    })
      .sort({ amount: -1 })
      .exec();
  }

  async findBidsByTeam(teamId: string): Promise<IBidDocument[]> {
    return BidModel.find({
      teamId: new Types.ObjectId(teamId),
    })
      .sort({ placedAt: -1 })
      .exec();
  }

  async markBidAsWinning(bidId: string): Promise<IBidDocument | null> {
    // First, unmark any other winning bids for the same listing
    const bid = await BidModel.findById(bidId).exec();
    if (!bid) {
      return null;
    }

    await BidModel.updateMany(
      { auctionListingId: bid.auctionListingId, isWinning: true },
      { isWinning: false }
    ).exec();

    return BidModel.findByIdAndUpdate(bidId, { isWinning: true }, { new: true }).exec();
  }

  async getAuctionStats(auctionId: string): Promise<{
    totalListings: number;
    sold: number;
    unsold: number;
    totalRevenue: number;
  }> {
    const listings = await this.findListingsForAuction(auctionId);
    
    let sold = 0;
    let unsold = 0;
    let totalRevenue = 0;

    for (const listing of listings) {
      if (listing.status === ListingStatus.SOLD && listing.winningBidId) {
        sold++;
        const winningBid = await BidModel.findById(listing.winningBidId).exec();
        if (winningBid) {
          totalRevenue += winningBid.amount;
        }
      } else if (listing.status === ListingStatus.UNSOLD) {
        unsold++;
      }
    }

    return {
      totalListings: listings.length,
      sold,
      unsold,
      totalRevenue,
    };
  }
}
