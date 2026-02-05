import mongoose, { Schema, Document, Types } from 'mongoose';
import { PlayerClass, PLAYER_CLASS_VALUES } from '../../../domain/enums/index.js';

export interface IMLOutputDocument extends Document {
  _id: Types.ObjectId;
  playerId: Types.ObjectId;
  suggestedClass: PlayerClass;
  confidenceA: number;
  confidenceB: number;
  confidenceC: number;
  featureVector: Record<string, number>;
  shapExplanation: {
    topFactors: Array<{
      feature: string;
      value: number;
      impact: number;
      direction: string;
      description: string;
    }>;
    summary: string;
  };
  modelVersion: string;
  modelName: string;
  generatedAt: Date;
}

const MLOutputSchema = new Schema<IMLOutputDocument>(
  {
    playerId: {
      type: Schema.Types.ObjectId,
      ref: 'Player',
      required: true,
      index: true,
    },
    suggestedClass: {
      type: String,
      enum: PLAYER_CLASS_VALUES,
      required: true,
    },
    confidenceA: { type: Number, required: true },
    confidenceB: { type: Number, required: true },
    confidenceC: { type: Number, required: true },
    featureVector: {
      type: Schema.Types.Mixed,
      required: true,
    },
    shapExplanation: {
      topFactors: [
        {
          feature: String,
          value: Number,
          impact: Number,
          direction: String,
          description: String,
        },
      ],
      summary: String,
    },
    modelVersion: { type: String, required: true },
    modelName: { type: String, required: true },
    generatedAt: { type: Date, default: Date.now },
  },
  {
    collection: 'ml_classification_outputs',
  }
);

// Index for querying player's ML history
MLOutputSchema.index({ playerId: 1, generatedAt: -1 });
MLOutputSchema.index({ modelVersion: 1 });

export const MLOutputModel = mongoose.model<IMLOutputDocument>(
  'MLOutput',
  MLOutputSchema
);
