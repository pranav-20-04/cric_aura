/**
 * Types of cricket players
 */
export enum PlayerType {
  BATTER = 'BATTER',
  BOWLER = 'BOWLER',
  ALL_ROUNDER = 'ALL_ROUNDER',
  WICKET_KEEPER = 'WICKET_KEEPER',
}

export const PLAYER_TYPE_VALUES = Object.values(PlayerType);

export function isValidPlayerType(value: string): value is PlayerType {
  return PLAYER_TYPE_VALUES.includes(value as PlayerType);
}
