import mongoose, { Schema, Document, Types } from 'mongoose';
import { AuctionStatus, AUCTION_STATUS_VALUES } from '../../../domain/enums/index.js';

export interface IAuctionDocument extends Document {
  _id: Types.ObjectId;
  name: string;
  auctionDate: Date;
  status: AuctionStatus;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const AuctionSchema = new Schema<IAuctionDocument>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    auctionDate: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: AUCTION_STATUS_VALUES,
      default: AuctionStatus.DRAFT,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
    collection: 'auctions',
  }
);

AuctionSchema.index({ status: 1 });
AuctionSchema.index({ auctionDate: 1 });

export const AuctionModel = mongoose.model<IAuctionDocument>('Auction', AuctionSchema);
