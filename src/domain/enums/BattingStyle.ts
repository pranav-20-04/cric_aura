/**
 * Batting hand preference
 */
export enum BattingStyle {
  RIGHT_HAND = 'RIGHT_HAND',
  LEFT_HAND = 'LEFT_HAND',
}

export const BATTING_STYLE_VALUES = Object.values(BattingStyle);

export function isValidBattingStyle(value: string): value is BattingStyle {
  return BATTING_STYLE_VALUES.includes(value as BattingStyle);
}
