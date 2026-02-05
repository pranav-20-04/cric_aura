import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IBowlingRecordDocument extends Document {
  _id: Types.ObjectId;
  trialSessionId: Types.ObjectId;
  oversBowled: number;
  runsConceded: number;
  wicketsTaken: number;
  maidens: number;
  wides: number;
  noBalls: number;
  recordedAt: Date;
}

const BowlingRecordSchema = new Schema<IBowlingRecordDocument>(
  {
    trialSessionId: {
      type: Schema.Types.ObjectId,
      ref: 'TrialSession',
      required: true,
      index: true,
    },
    oversBowled: {
      type: Number,
      required: true,
      min: 0,
    },
    runsConceded: {
      type: Number,
      required: true,
      min: 0,
    },
    wicketsTaken: {
      type: Number,
      required: true,
      min: 0,
    },
    maidens: {
      type: Number,
      required: true,
      min: 0,
    },
    wides: {
      type: Number,
      required: true,
      min: 0,
    },
    noBalls: {
      type: Number,
      required: true,
      min: 0,
    },
    recordedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    collection: 'bowling_records',
  }
);

// IMMUTABILITY: Prevent updates and deletes
BowlingRecordSchema.pre('findOneAndUpdate', function () {
  throw new Error('Bowling records are immutable and cannot be updated');
});

BowlingRecordSchema.pre('updateOne', function () {
  throw new Error('Bowling records are immutable and cannot be updated');
});

BowlingRecordSchema.pre('updateMany', function () {
  throw new Error('Bowling records are immutable and cannot be updated');
});

BowlingRecordSchema.pre('findOneAndDelete', function () {
  throw new Error('Bowling records are immutable and cannot be deleted');
});

BowlingRecordSchema.pre('deleteOne', function () {
  throw new Error('Bowling records are immutable and cannot be deleted');
});

BowlingRecordSchema.pre('deleteMany', function () {
  throw new Error('Bowling records are immutable and cannot be deleted');
});

export const BowlingRecordModel = mongoose.model<IBowlingRecordDocument>(
  'BowlingRecord',
  BowlingRecordSchema
);
