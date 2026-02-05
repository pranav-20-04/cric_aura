import mongoose, { Schema, Document, Types } from 'mongoose';

export interface ITrialSessionDocument extends Document {
  _id: Types.ObjectId;
  playerId: Types.ObjectId;
  recordedBy: Types.ObjectId;
  trialDate: Date;
  venue: string;
  notes?: string;
  isVoided: boolean;
  createdAt: Date;
}

const TrialSessionSchema = new Schema<ITrialSessionDocument>(
  {
    playerId: {
      type: Schema.Types.ObjectId,
      ref: 'Player',
      required: true,
      index: true,
    },
    recordedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    trialDate: {
      type: Date,
      required: true,
    },
    venue: {
      type: String,
      required: true,
      trim: true,
    },
    notes: {
      type: String,
      trim: true,
    },
    isVoided: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: false },
    collection: 'trial_sessions',
  }
);

// Compound index for player trials lookup
TrialSessionSchema.index({ playerId: 1, createdAt: -1 });
TrialSessionSchema.index({ trialDate: -1 });

export const TrialSessionModel = mongoose.model<ITrialSessionDocument>(
  'TrialSession',
  TrialSessionSchema
);
