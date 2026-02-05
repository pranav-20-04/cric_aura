import { Types } from 'mongoose';
import { DerivedMetricsModel, IDerivedMetricsDocument } from '../models/index.js';
import { BaseRepository } from './BaseRepository.js';

export class MetricsRepository extends BaseRepository<IDerivedMetricsDocument> {
  constructor() {
    super(DerivedMetricsModel);
  }

  async findByPlayerId(playerId: string): Promise<IDerivedMetricsDocument | null> {
    return this.model.findOne({
      playerId: new Types.ObjectId(playerId),
    }).exec();
  }

  async upsertMetrics(
    playerId: string,
    metrics: Partial<IDerivedMetricsDocument>
  ): Promise<IDerivedMetricsDocument> {
    return this.model.findOneAndUpdate(
      { playerId: new Types.ObjectId(playerId) },
      {
        ...metrics,
        playerId: new Types.ObjectId(playerId),
        computedAt: new Date(),
      },
      { upsert: true, new: true }
    ).exec() as Promise<IDerivedMetricsDocument>;
  }

  async incrementComputationVersion(playerId: string): Promise<void> {
    await this.model.findOneAndUpdate(
      { playerId: new Types.ObjectId(playerId) },
      { $inc: { computationVersion: 1 }, computedAt: new Date() }
    ).exec();
  }

  async getPlayersNeedingRecomputation(olderThanDays: number = 7): Promise<IDerivedMetricsDocument[]> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - olderThanDays);
    
    return this.model.find({
      computedAt: { $lt: cutoffDate },
    }).exec();
  }
}
