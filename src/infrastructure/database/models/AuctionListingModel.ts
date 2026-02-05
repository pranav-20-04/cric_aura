import mongoose, { Schema, Document, Types } from 'mongoose';
import {
  ListingStatus,
  PlayerClass,
  LISTING_STATUS_VALUES,
  PLAYER_CLASS_VALUES,
} from '../../../domain/enums/index.js';

export interface IAuctionListingDocument extends Document {
  _id: Types.ObjectId;
  auctionId: Types.ObjectId;
  playerId: Types.ObjectId;
  playerClass: PlayerClass;
  basePrice: number;
  reservePrice?: number;
  status: ListingStatus;
  winningBidId?: Types.ObjectId;
  listedAt: Date;
  updatedAt: Date;
}

const AuctionListingSchema = new Schema<IAuctionListingDocument>(
  {
    auctionId: {
      type: Schema.Types.ObjectId,
      ref: 'Auction',
      required: true,
      index: true,
    },
    playerId: {
      type: Schema.Types.ObjectId,
      ref: 'Player',
      required: true,
    },
    playerClass: {
      type: String,
      enum: PLAYER_CLASS_VALUES,
      required: true,
    },
    basePrice: {
      type: Number,
      required: true,
      min: 0,
    },
    reservePrice: {
      type: Number,
      min: 0,
    },
    status: {
      type: String,
      enum: LISTING_STATUS_VALUES,
      default: ListingStatus.PENDING,
    },
    winningBidId: {
      type: Schema.Types.ObjectId,
      ref: 'Bid',
    },
    listedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: { createdAt: 'listedAt', updatedAt: 'updatedAt' },
    collection: 'auction_listings',
  }
);

// Compound index for auction listings
AuctionListingSchema.index({ auctionId: 1, status: 1 });
// Prevent duplicate player in same auction
AuctionListingSchema.index({ auctionId: 1, playerId: 1 }, { unique: true });

export const AuctionListingModel = mongoose.model<IAuctionListingDocument>(
  'AuctionListing',
  AuctionListingSchema
);
