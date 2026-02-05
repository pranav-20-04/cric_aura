import mongoose, { Schema, Document, Types } from 'mongoose';
import { Role, ROLE_VALUES } from '../../../domain/enums/index.js';

export interface IUserDocument extends Document {
  _id: Types.ObjectId;
  email?: string;
  phoneNumber?: string;
  passwordHash: string;
  role: Role;
  fullName: string;
  isActive: boolean;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUserDocument>(
  {
    email: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
      sparse: true,
      index: true,
    },
    phoneNumber: {
      type: String,
      unique: true,
      trim: true,
      sparse: true,
      index: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ROLE_VALUES,
      required: true,
      default: Role.PLAYER,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastLoginAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
    collection: 'users',
  }
);

// Indexes
UserSchema.index({ role: 1 });
UserSchema.index({ isActive: 1 });

export const UserModel = mongoose.model<IUserDocument>('User', UserSchema);
