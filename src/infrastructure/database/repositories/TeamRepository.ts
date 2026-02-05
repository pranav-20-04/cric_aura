import { Types } from 'mongoose';
import { TeamModel, ITeamDocument } from '../models/index.js';
import { BaseRepository } from './BaseRepository.js';

export class TeamRepository extends BaseRepository<ITeamDocument> {
  constructor() {
    super(TeamModel);
  }

  async findByName(name: string): Promise<ITeamDocument | null> {
    return this.model.findOne({ name }).exec();
  }

  async findByOwner(ownerUserId: string): Promise<ITeamDocument[]> {
    return this.model.find({
      ownerUserId: new Types.ObjectId(ownerUserId),
    }).exec();
  }

  async updateBudget(
    teamId: string,
    budgetRemaining: number
  ): Promise<ITeamDocument | null> {
    return this.model.findByIdAndUpdate(
      teamId,
      { budgetRemaining },
      { new: true }
    ).exec();
  }

  async deductFromBudget(
    teamId: string,
    amount: number
  ): Promise<ITeamDocument | null> {
    return this.model.findByIdAndUpdate(
      teamId,
      { $inc: { budgetRemaining: -amount } },
      { new: true }
    ).exec();
  }

  async nameExists(name: string, excludeId?: string): Promise<boolean> {
    const filter: Record<string, unknown> = { name };
    if (excludeId) {
      filter._id = { $ne: excludeId };
    }
    return this.exists(filter);
  }
}
