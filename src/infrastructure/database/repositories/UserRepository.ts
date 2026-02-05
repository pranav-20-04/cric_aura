import { UserModel, IUserDocument } from '../models/index.js';
import { BaseRepository } from './BaseRepository.js';
import { Role } from '../../../domain/enums/index.js';

export class UserRepository extends BaseRepository<IUserDocument> {
  constructor() {
    super(UserModel);
  }

  async findByEmail(email: string): Promise<IUserDocument | null> {
    return this.model.findOne({ email: email.toLowerCase() }).exec();
  }

  async findByPhoneNumber(phoneNumber: string): Promise<IUserDocument | null> {
    return this.model.findOne({ phoneNumber }).exec();
  }

  async findByIdentifier(identifier: string): Promise<IUserDocument | null> {
    // Check if identifier is email or phone number
    if (identifier.includes('@')) {
      return this.findByEmail(identifier);
    }
    return this.findByPhoneNumber(identifier);
  }

  async findByRole(role: Role): Promise<IUserDocument[]> {
    return this.model.find({ role, isActive: true }).exec();
  }

  async findActiveUsers(): Promise<IUserDocument[]> {
    return this.model.find({ isActive: true }).exec();
  }

  async updateLastLogin(userId: string): Promise<void> {
    await this.model.findByIdAndUpdate(userId, {
      lastLoginAt: new Date(),
    }).exec();
  }

  async deactivate(userId: string): Promise<IUserDocument | null> {
    return this.model.findByIdAndUpdate(
      userId,
      { isActive: false },
      { new: true }
    ).exec();
  }

  async emailExists(email: string, excludeId?: string): Promise<boolean> {
    const filter: Record<string, unknown> = { email: email.toLowerCase() };
    if (excludeId) {
      filter._id = { $ne: excludeId };
    }
    return this.exists(filter);
  }

  async phoneNumberExists(phoneNumber: string, excludeId?: string): Promise<boolean> {
    const filter: Record<string, unknown> = { phoneNumber };
    if (excludeId) {
      filter._id = { $ne: excludeId };
    }
    return this.exists(filter);
  }
}
