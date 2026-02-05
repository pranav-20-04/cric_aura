import { PlayerRepository, TrialRepository, AuctionRepository } from '../../infrastructure/database/repositories/index.js';
import { auditLogger } from '../../infrastructure/audit/index.js';
import { NotFoundError, ConflictError } from '../../shared/errors/index.js';
import { PlayerType, AuctionStatus, ListingStatus } from '../../domain/enums/index.js';
import type { Player, CreatePlayerInput, UpdatePlayerInput } from '../../domain/entities/index.js';
import { PlayerDTO, PlayerListDTO, toPlayerDTO } from '../dto/index.js';
import { BidModel } from '../../infrastructure/database/models/index.js';

export class PlayerService {
  private playerRepository: PlayerRepository;
  private trialRepository: TrialRepository;
  private auctionRepository: AuctionRepository;

  constructor() {
    this.playerRepository = new PlayerRepository();
    this.trialRepository = new TrialRepository();
    this.auctionRepository = new AuctionRepository();
  }

  async getDashboardStats(): Promise<any> {
    const [
      playerStats,
      trialCount,
      activeAuctions,
      upcomingAuctions,
      allAuctions
    ] = await Promise.all([
      this.playerRepository.getPlayerCount(),
      this.trialRepository.count({ isVoided: false }),
      this.auctionRepository.findByStatus(AuctionStatus.OPEN),
      this.auctionRepository.findUpcoming(),
      this.auctionRepository.findMany({}), // Use findMany with empty filter
    ]);

    // Calculate total revenue across all auctions
    let totalRevenue = 0;
    for (const auction of allAuctions) {
      const stats = await this.auctionRepository.getAuctionStats(auction._id.toString());
      totalRevenue += stats.totalRevenue;
    }

    return {
      totalPlayersRegistered: playerStats.total,
      trialsConducted: trialCount,
      auctionRevenue: totalRevenue,
      activeAuctions: activeAuctions.length,
      upcomingEvents: upcomingAuctions.map((a: any) => ({
        id: a._id.toString(),
        name: a.name,
        date: a.auctionDate.toISOString(),
      })),
    };
  }

  async createPlayer(input: CreatePlayerInput, createdBy: string): Promise<PlayerDTO> {
    const player = await this.playerRepository.create({
      fullName: input.fullName,
      dateOfBirth: input.dateOfBirth,
      playerType: input.playerType,
      battingStyle: input.battingStyle,
      bowlingStyle: input.bowlingStyle,
      contactPhone: input.contactPhone,
      contactEmail: input.contactEmail,
      isActive: true,
    });

    await auditLogger.log({
      userId: createdBy,
      entityType: 'Player',
      entityId: player._id.toString(),
      action: 'CREATE',
      newValue: { fullName: input.fullName, playerType: input.playerType },
    });

    return this.toDTO(player);
  }

  async getPlayerById(playerId: string): Promise<PlayerDTO> {
    const player = await this.playerRepository.findByIdOrThrow(playerId, 'Player');
    return this.toDTO(player);
  }

  async getPlayerByUserId(userId: string): Promise<PlayerDTO> {
    const player = await this.playerRepository.findByUserId(userId);
    if (!player) {
      throw new NotFoundError('Player profile', userId);
    }
    return this.toDTO(player);
  }

  async updatePlayerByUserId(
    userId: string,
    input: UpdatePlayerInput,
    updatedBy: string
  ): Promise<PlayerDTO> {
    const player = await this.playerRepository.findByUserId(userId);
    if (!player) {
      throw new NotFoundError('Player profile', userId);
    }
    
    return this.updatePlayer(player._id.toString(), input, updatedBy);
  }

  async listPlayers(
    page: number = 1,
    limit: number = 20,
    filters?: { playerType?: PlayerType; isActive?: boolean }
  ): Promise<PlayerListDTO> {
    const filter: Record<string, unknown> = {};
    
    if (filters?.playerType) {
      filter.playerType = filters.playerType;
    }
    if (filters?.isActive !== undefined) {
      filter.isActive = filters.isActive;
    }

    const result = await this.playerRepository.findWithPagination(
      filter,
      page,
      limit,
      { fullName: 1 }
    );

    return {
      players: result.data.map(p => this.toDTO(p)),
      total: result.total,
      page: result.page,
      limit: result.limit,
      totalPages: result.totalPages,
    };
  }

  async searchPlayers(query: string): Promise<PlayerDTO[]> {
    const players = await this.playerRepository.findByName(query);
    return players.map(p => this.toDTO(p));
  }

  async updatePlayer(
    playerId: string,
    input: UpdatePlayerInput,
    updatedBy: string
  ): Promise<PlayerDTO> {
    const existing = await this.playerRepository.findByIdOrThrow(playerId, 'Player');
    
    const updated = await this.playerRepository.updateById(playerId, input as any);
    if (!updated) {
      throw new NotFoundError('Player', playerId);
    }

    await auditLogger.log({
      userId: updatedBy,
      entityType: 'Player',
      entityId: playerId,
      action: 'UPDATE',
      oldValue: { fullName: existing.fullName },
      newValue: input as any,
    });

    return this.toDTO(updated);
  }

  async deactivatePlayer(playerId: string, deactivatedBy: string): Promise<PlayerDTO> {
    const player = await this.playerRepository.deactivate(playerId);
    if (!player) {
      throw new NotFoundError('Player', playerId);
    }

    await auditLogger.log({
      userId: deactivatedBy,
      entityType: 'Player',
      entityId: playerId,
      action: 'DEACTIVATE',
    });

    return this.toDTO(player);
  }

  async getPlayerStats(): Promise<{ total: number; active: number }> {
    return this.playerRepository.getPlayerCount();
  }

  private toDTO(player: { 
    _id: { toString(): string }; 
    fullName: string; 
    dateOfBirth: Date; 
    playerType: PlayerType; 
    battingStyle: string; 
    bowlingStyle: string; 
    contactPhone?: string; 
    contactEmail?: string; 
    registeredAt: Date; 
    isActive: boolean 
  }): PlayerDTO {
    return {
      id: player._id.toString(),
      fullName: player.fullName,
      dateOfBirth: player.dateOfBirth.toISOString(),
      playerType: player.playerType,
      battingStyle: player.battingStyle,
      bowlingStyle: player.bowlingStyle,
      contactPhone: player.contactPhone,
      contactEmail: player.contactEmail,
      registeredAt: player.registeredAt.toISOString(),
      isActive: player.isActive,
    };
  }
}
