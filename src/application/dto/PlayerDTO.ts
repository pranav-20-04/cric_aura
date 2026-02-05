import type {
  Player,
  CreatePlayerInput,
  UpdatePlayerInput,
} from '../../domain/entities/index.js';

/**
 * Data Transfer Object for Player responses
 */
export interface PlayerDTO {
  id: string;
  fullName: string;
  dateOfBirth: string;
  playerType: string;
  battingStyle: string;
  bowlingStyle: string;
  contactPhone?: string;
  contactEmail?: string;
  registeredAt: string;
  isActive: boolean;
}

/**
 * DTO for player list with pagination
 */
export interface PlayerListDTO {
  players: PlayerDTO[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/**
 * DTO for player history (trials, classifications)
 */
export interface PlayerHistoryDTO {
  player: PlayerDTO;
  trialsCount: number;
  currentClass?: string;
  classificationHistory: Array<{
    finalClass: string;
    decidedAt: string;
    justification: string;
  }>;
}

/**
 * Convert domain entity to DTO
 */
export function toPlayerDTO(player: Player): PlayerDTO {
  return {
    id: player.id,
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

export type { CreatePlayerInput, UpdatePlayerInput };
