import { PlayerType, BattingStyle, BowlingStyle } from '../enums/index.js';

/**
 * Player entity interface
 * Represents a cricket player in the system
 */
export interface Player {
  id: string;
  fullName: string;
  dateOfBirth: Date;
  playerType: PlayerType;
  battingStyle: BattingStyle;
  bowlingStyle: BowlingStyle;
  contactPhone?: string;
  contactEmail?: string;
  registeredAt: Date;
  updatedAt: Date;
  isActive: boolean;
}

/**
 * Input for creating a new player
 */
export interface CreatePlayerInput {
  fullName: string;
  dateOfBirth: Date;
  playerType: PlayerType;
  battingStyle: BattingStyle;
  bowlingStyle: BowlingStyle;
  contactPhone?: string;
  contactEmail?: string;
}

/**
 * Input for updating a player
 */
export interface UpdatePlayerInput {
  fullName?: string;
  dateOfBirth?: Date;
  playerType?: PlayerType;
  battingStyle?: BattingStyle;
  bowlingStyle?: BowlingStyle;
  contactPhone?: string;
  contactEmail?: string;
  isActive?: boolean;
}

/**
 * Player summary for listings
 */
export interface PlayerSummary {
  id: string;
  fullName: string;
  playerType: PlayerType;
  isActive: boolean;
}
