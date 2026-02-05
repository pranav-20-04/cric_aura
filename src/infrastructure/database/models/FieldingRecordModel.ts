import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IFieldingRecordDocument extends Document {
  _id: Types.ObjectId;
  trialSessionId: Types.ObjectId;
  catchesTaken: number;
  catchesDropped: number;
  runOuts: number;
  stumpings: number;
  recordedAt: Date;
}

const FieldingRecordSchema = new Schema<IFieldingRecordDocument>(
  {
    trialSessionId: {
      type: Schema.Types.ObjectId,
      ref: 'TrialSession',
      required: true,
      index: true,
    },
    catchesTaken: {
      type: Number,
      required: true,
      min: 0,
    },
    catchesDropped: {
      type: Number,
      required: true,
      min: 0,
    },
    runOuts: {
      type: Number,
      required: true,
      min: 0,
    },
    stumpings: {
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
    collection: 'fielding_records',
  }
);

// IMMUTABILITY: Prevent updates and deletes
FieldingRecordSchema.pre('findOneAndUpdate', function () {
  throw new Error('Fielding records are immutable and cannot be updated');
});

FieldingRecordSchema.pre('updateOne', function () {
  throw new Error('Fielding records are immutable and cannot be updated');
});

FieldingRecordSchema.pre('updateMany', function () {
  throw new Error('Fielding records are immutable and cannot be updated');
});

FieldingRecordSchema.pre('findOneAndDelete', function () {
  throw new Error('Fielding records are immutable and cannot be deleted');
});

FieldingRecordSchema.pre('deleteOne', function () {
  throw new Error('Fielding records are immutable and cannot be deleted');
});

FieldingRecordSchema.pre('deleteMany', function () {
  throw new Error('Fielding records are immutable and cannot be deleted');
});

export const FieldingRecordModel = mongoose.model<IFieldingRecordDocument>(
  'FieldingRecord',
  FieldingRecordSchema
);
