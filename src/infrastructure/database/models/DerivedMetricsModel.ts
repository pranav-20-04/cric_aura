import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IDerivedMetricsDocument extends Document {
  _id: Types.ObjectId;
  playerId: Types.ObjectId;
  
  // Batting metrics
  battingAverage: number;
  battingStrikeRate: number;
  boundaryPercentage: number;
  battingConsistency: number;
  
  // Bowling metrics
  bowlingAverage: number;
  bowlingEconomy: number;
  bowlingStrikeRate: number;
  bowlingConsistency: number;
  
  // Fielding metrics
  catchSuccessRate: number;
  fieldingEfficiency: number;
  
  // Meta
  compositeScore: number;
  totalTrialsCount: number;
  computedAt: Date;
  computationVersion: number;
}

const DerivedMetricsSchema = new Schema<IDerivedMetricsDocument>(
  {
    playerId: {
      type: Schema.Types.ObjectId,
      ref: 'Player',
      required: true,
    },
    battingAverage: { type: Number, default: 0 },
    battingStrikeRate: { type: Number, default: 0 },
    boundaryPercentage: { type: Number, default: 0 },
    battingConsistency: { type: Number, default: 0 },
    bowlingAverage: { type: Number, default: 0 },
    bowlingEconomy: { type: Number, default: 0 },
    bowlingStrikeRate: { type: Number, default: 0 },
    bowlingConsistency: { type: Number, default: 0 },
    catchSuccessRate: { type: Number, default: 0 },
    fieldingEfficiency: { type: Number, default: 0 },
    compositeScore: { type: Number, default: 0 },
    totalTrialsCount: { type: Number, default: 0 },
    computedAt: { type: Date, default: Date.now },
    computationVersion: { type: Number, default: 1 },
  },
  {
    collection: 'derived_metrics',
  }
);

// Only one metrics record per player (upsert pattern)
DerivedMetricsSchema.index({ playerId: 1 }, { unique: true });

export const DerivedMetricsModel = mongoose.model<IDerivedMetricsDocument>(
  'DerivedMetrics',
  DerivedMetricsSchema
);
