/**
 * Bowling style/type
 */
export enum BowlingStyle {
  PACE = 'PACE',
  SPIN = 'SPIN',
  MEDIUM = 'MEDIUM',
  NONE = 'NONE',  // For pure batters
}

export const BOWLING_STYLE_VALUES = Object.values(BowlingStyle);

export function isValidBowlingStyle(value: string): value is BowlingStyle {
  return BOWLING_STYLE_VALUES.includes(value as BowlingStyle);
}
