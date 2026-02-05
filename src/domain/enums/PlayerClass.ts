/**
 * Player classification tiers
 * A = Top tier, highest value
 * B = Mid tier, moderate value
 * C = Entry tier, base value
 */
export enum PlayerClass {
  A = 'A',
  B = 'B',
  C = 'C',
}

export const PLAYER_CLASS_VALUES = Object.values(PlayerClass);

export function isValidPlayerClass(value: string): value is PlayerClass {
  return PLAYER_CLASS_VALUES.includes(value as PlayerClass);
}
