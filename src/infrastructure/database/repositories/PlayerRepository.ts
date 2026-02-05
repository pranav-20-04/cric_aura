import { PlayerModel, IPlayerDocument } from '../models/index.js';
import { BaseRepository } from './BaseRepository.js';
import { PlayerType } from '../../../domain/enums/index.js';

export class PlayerRepository extends BaseRepository<IPlayerDocument> {
  constructor() {
    super(PlayerModel);
  }

  async findByName(name: string): Promise<IPlayerDocument[]> {
    return this.model
      .find({ $text: { $search: name } })
      .limit(20)
      .exec();
  }

  async findByPlayerType(playerType: PlayerType): Promise<IPlayerDocument[]> {
    return this.model.find({ playerType, isActive: true }).exec();
  }

  async findActivePlayers(): Promise<IPlayerDocument[]> {
    return this.model.find({ isActive: true }).sort({ fullName: 1 }).exec();
  }

  async findByUserId(userId: string): Promise<IPlayerDocument | null> {
    return this.model.findOne({ userId }).exec();
  }

  async deactivate(playerId: string): Promise<IPlayerDocument | null> {
    return this.model.findByIdAndUpdate(
      playerId,
      { isActive: false },
      { new: true }
    ).exec();
  }

  async getPlayerCount(): Promise<{ total: number; active: number }> {
    const [total, active] = await Promise.all([
      this.model.countDocuments().exec(),
      this.model.countDocuments({ isActive: true }).exec(),
    ]);
    return { total, active };
  }
}
