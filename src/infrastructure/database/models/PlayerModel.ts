import mongoose, { Schema, Document, Types } from 'mongoose';
import {
  PlayerType,
  BattingStyle,
  BowlingStyle,
  PLAYER_TYPE_VALUES,
  BATTING_STYLE_VALUES,
  BOWLING_STYLE_VALUES,
} from '../../../domain/enums/index.js';

export interface IPlayerDocument extends Document {
  _id: Types.ObjectId;
  fullName: string;
  dateOfBirth: Date;
  playerType: PlayerType;
  battingStyle: BattingStyle;
  bowlingStyle: BowlingStyle;
  contactPhone?: string;
  contactEmail?: string;
  userId?: Types.ObjectId;
  registeredAt: Date;
  updatedAt: Date;
  isActive: boolean;
}

const PlayerSchema = new Schema<IPlayerDocument>(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
      index: 'text',  // Enable text search
    },
    dateOfBirth: {
      type: Date,
      required: true,
    },
    playerType: {
      type: String,
      enum: PLAYER_TYPE_VALUES,
      required: true,
    },
    battingStyle: {
      type: String,
      enum: BATTING_STYLE_VALUES,
      required: true,
    },
    bowlingStyle: {
      type: String,
      enum: BOWLING_STYLE_VALUES,
      required: true,
    },
    contactPhone: {
      type: String,
      trim: true,
    },
    contactEmail: {
      type: String,
      lowercase: true,
      trim: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      unique: true,
      sparse: true,
    },
    registeredAt: {
      type: Date,
      default: Date.now,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: { createdAt: 'registeredAt', updatedAt: 'updatedAt' },
    collection: 'players',
  }
);

// Indexes
PlayerSchema.index({ playerType: 1 });
PlayerSchema.index({ isActive: 1 });
PlayerSchema.index({ registeredAt: -1 });

export const PlayerModel = mongoose.model<IPlayerDocument>('Player', PlayerSchema);
