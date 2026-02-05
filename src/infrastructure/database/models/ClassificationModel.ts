import mongoose, { Schema, Document, Types } from 'mongoose';
import { PlayerClass, PLAYER_CLASS_VALUES } from '../../../domain/enums/index.js';

export interface IClassificationDocument extends Document {
  _id: Types.ObjectId;
  playerId: Types.ObjectId;
  decidedBy: Types.ObjectId;
  mlOutputId?: Types.ObjectId;
  finalClass: PlayerClass;
  previousClass?: PlayerClass;
  justification: string;
  decidedAt: Date;
  isCurrent: boolean;
}

const ClassificationSchema = new Schema<IClassificationDocument>(
  {
    playerId: {
      type: Schema.Types.ObjectId,
      ref: 'Player',
      required: true,
    },
    decidedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    mlOutputId: {
      type: Schema.Types.ObjectId,
      ref: 'MLOutput',
    },
    finalClass: {
      type: String,
      enum: PLAYER_CLASS_VALUES,
      required: true,
    },
    previousClass: {
      type: String,
      enum: PLAYER_CLASS_VALUES,
    },
    justification: {
      type: String,
      required: true,
      minlength: 10,
    },
    decidedAt: {
      type: Date,
      default: Date.now,
    },
    isCurrent: {
      type: Boolean,
      default: true,
    },
  },
  {
    collection: 'classifications',
  }
);

// Index for finding current classification
ClassificationSchema.index({ playerId: 1, isCurrent: 1 });
ClassificationSchema.index({ decidedAt: -1 });

export const ClassificationModel = mongoose.model<IClassificationDocument>(
  'Classification',
  ClassificationSchema
);
