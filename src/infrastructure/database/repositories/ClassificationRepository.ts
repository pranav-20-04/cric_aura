import { Types } from 'mongoose';
import { ClassificationModel, IClassificationDocument } from '../models/index.js';
import { BaseRepository } from './BaseRepository.js';
import { PlayerClass } from '../../../domain/enums/index.js';

export class ClassificationRepository extends BaseRepository<IClassificationDocument> {
  constructor() {
    super(ClassificationModel);
  }

  async findCurrentForPlayer(playerId: string): Promise<IClassificationDocument | null> {
    return this.model.findOne({
      playerId: new Types.ObjectId(playerId),
      isCurrent: true,
    }).exec();
  }

  async findHistoryForPlayer(playerId: string): Promise<IClassificationDocument[]> {
    return this.model
      .find({ playerId: new Types.ObjectId(playerId) })
      .sort({ decidedAt: -1 })
      .exec();
  }

  async createClassification(
    data: Partial<IClassificationDocument>
  ): Promise<IClassificationDocument> {
    // First, mark any existing current classification as not current
    await this.model.updateMany(
      { playerId: data.playerId, isCurrent: true },
      { isCurrent: false }
    ).exec();
    
    // Create new classification as current
    const classification = new this.model({
      ...data,
      isCurrent: true,
      decidedAt: new Date(),
    });
    
    return classification.save();
  }

  async getPlayersByClass(playerClass: PlayerClass): Promise<IClassificationDocument[]> {
    return this.model.find({
      finalClass: playerClass,
      isCurrent: true,
    }).exec();
  }

  async getClassDistribution(): Promise<Record<PlayerClass, number>> {
    const result = await this.model.aggregate([
      { $match: { isCurrent: true } },
      { $group: { _id: '$finalClass', count: { $sum: 1 } } },
    ]).exec();
    
    const distribution: Record<PlayerClass, number> = {
      [PlayerClass.A]: 0,
      [PlayerClass.B]: 0,
      [PlayerClass.C]: 0,
    };
    
    for (const item of result) {
      distribution[item._id as PlayerClass] = item.count;
    }
    
    return distribution;
  }

  async getUnclassifiedPlayerIds(allPlayerIds: string[]): Promise<string[]> {
    const classified = await this.model
      .find({ isCurrent: true })
      .select('playerId')
      .exec();
    
    const classifiedIds = new Set(classified.map(c => c.playerId.toString()));
    
    return allPlayerIds.filter(id => !classifiedIds.has(id));
  }
}
