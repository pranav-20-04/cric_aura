import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IBattingRecordDocument extends Document {
  _id: Types.ObjectId;
  trialSessionId: Types.ObjectId;
  ballsFaced: number;
  runsScored: number;
  fours: number;
  sixes: number;
  isOut: boolean;
  dismissalType?: string;
  recordedAt: Date;
}

const BattingRecordSchema = new Schema<IBattingRecordDocument>(
  {
    trialSessionId: {
      type: Schema.Types.ObjectId,
      ref: 'TrialSession',
      required: true,
      index: true,
    },
    ballsFaced: {
      type: Number,
      required: true,
      min: 0,
    },
    runsScored: {
      type: Number,
      required: true,
      min: 0,
    },
    fours: {
      type: Number,
      required: true,
      min: 0,
    },
    sixes: {
      type: Number,
      required: true,
      min: 0,
    },
    isOut: {
      type: Boolean,
      required: true,
    },
    dismissalType: {
      type: String,
      trim: true,
    },
    recordedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    collection: 'batting_records',
  }
);

// IMMUTABILITY: Prevent updates and deletes
BattingRecordSchema.pre('findOneAndUpdate', function () {
  throw new Error('Batting records are immutable and cannot be updated');
});

BattingRecordSchema.pre('updateOne', function () {
  throw new Error('Batting records are immutable and cannot be updated');
});

BattingRecordSchema.pre('updateMany', function () {
  throw new Error('Batting records are immutable and cannot be updated');
});

BattingRecordSchema.pre('findOneAndDelete', function () {
  throw new Error('Batting records are immutable and cannot be deleted');
});

BattingRecordSchema.pre('deleteOne', function () {
  throw new Error('Batting records are immutable and cannot be deleted');
});

BattingRecordSchema.pre('deleteMany', function () {
  throw new Error('Batting records are immutable and cannot be deleted');
});

export const BattingRecordModel = mongoose.model<IBattingRecordDocument>(
  'BattingRecord',
  BattingRecordSchema
);
