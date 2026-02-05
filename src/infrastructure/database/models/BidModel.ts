import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IBidDocument extends Document {
  _id: Types.ObjectId;
  auctionListingId: Types.ObjectId;
  teamId: Types.ObjectId;
  placedBy: Types.ObjectId;
  amount: number;
  placedAt: Date;
  isWinning: boolean;
}

const BidSchema = new Schema<IBidDocument>(
  {
    auctionListingId: {
      type: Schema.Types.ObjectId,
      ref: 'AuctionListing',
      required: true,
      index: true,
    },
    teamId: {
      type: Schema.Types.ObjectId,
      ref: 'Team',
      required: true,
    },
    placedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    placedAt: {
      type: Date,
      default: Date.now,
    },
    isWinning: {
      type: Boolean,
      default: false,
    },
  },
  {
    collection: 'bids',
  }
);

// Index for bid history
BidSchema.index({ auctionListingId: 1, placedAt: -1 });
BidSchema.index({ teamId: 1 });

export const BidModel = mongoose.model<IBidDocument>('Bid', BidSchema);
