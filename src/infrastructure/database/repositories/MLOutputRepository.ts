import { Types } from 'mongoose';
import { MLOutputModel, IMLOutputDocument } from '../models/index.js';
import { BaseRepository } from './BaseRepository.js';

export class MLOutputRepository extends BaseRepository<IMLOutputDocument> {
  constructor() {
    super(MLOutputModel);
  }

  async findByPlayerId(playerId: string): Promise<IMLOutputDocument[]> {
    return this.model
      .find({ playerId: new Types.ObjectId(playerId) })
      .sort({ generatedAt: -1 })
      .exec();
  }

  async findLatestForPlayer(playerId: string): Promise<IMLOutputDocument | null> {
    return this.model
      .findOne({ playerId: new Types.ObjectId(playerId) })
      .sort({ generatedAt: -1 })
      .exec();
  }

  async findByModelVersion(modelVersion: string): Promise<IMLOutputDocument[]> {
    return this.model.find({ modelVersion }).exec();
  }

  async getOutputCountByModel(): Promise<Array<{ modelVersion: string; count: number }>> {
    const result = await this.model.aggregate([
      { $group: { _id: '$modelVersion', count: { $sum: 1 } } },
      { $project: { modelVersion: '$_id', count: 1, _id: 0 } },
    ]).exec();
    
    return result as Array<{ modelVersion: string; count: number }>;
  }
}
