import mongoose, { Schema, Document, Types } from 'mongoose';

export interface ITeamDocument extends Document {
  _id: Types.ObjectId;
  name: string;
  budgetTotal: number;
  budgetRemaining: number;
  ownerUserId: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const TeamSchema = new Schema<ITeamDocument>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },
    budgetTotal: {
      type: Number,
      required: true,
      min: 0,
    },
    budgetRemaining: {
      type: Number,
      required: true,
      min: 0,
    },
    ownerUserId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
    collection: 'teams',
  }
);

// Pre-save hook to initialize budgetRemaining
TeamSchema.pre('save', function (next) {
  if (this.isNew && this.budgetRemaining === undefined) {
    this.budgetRemaining = this.budgetTotal;
  }
  next();
});

export const TeamModel = mongoose.model<ITeamDocument>('Team', TeamSchema);
