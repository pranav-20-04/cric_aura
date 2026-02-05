import { PlayerClass } from '../enums/index.js';
import type { DerivedMetrics } from '../entities/index.js';

/**
 * Classification thresholds
 * These define the boundaries for A/B/C classification
 */
export const CLASSIFICATION_THRESHOLDS = {
  // Composite score thresholds
  CLASS_A_MIN_SCORE: 75,
  CLASS_B_MIN_SCORE: 50,
  
  // Minimum trials required for classification
  MIN_TRIALS_FOR_CLASSIFICATION: 3,
  
  // Weights for composite score calculation
  WEIGHTS: {
    BATTING: 0.35,
    BOWLING: 0.35,
    FIELDING: 0.15,
    CONSISTENCY: 0.15,
  },
} as const;

/**
 * Computes suggested player class based on derived metrics
 * This is the rule-based classification (not ML)
 */
export function computeSuggestedClass(metrics: DerivedMetrics): PlayerClass {
  const score = metrics.compositeScore;
  
  if (score >= CLASSIFICATION_THRESHOLDS.CLASS_A_MIN_SCORE) {
    return PlayerClass.A;
  }
  if (score >= CLASSIFICATION_THRESHOLDS.CLASS_B_MIN_SCORE) {
    return PlayerClass.B;
  }
  return PlayerClass.C;
}

/**
 * Checks if a player has enough trials for classification
 */
export function hasEnoughTrialsForClassification(trialsCount: number): boolean {
  return trialsCount >= CLASSIFICATION_THRESHOLDS.MIN_TRIALS_FOR_CLASSIFICATION;
}

/**
 * Validates a classification override
 * Returns true if the override is allowed
 */
export function validateClassificationOverride(
  currentClass: PlayerClass | undefined,
  newClass: PlayerClass,
  justification: string
): { valid: boolean; reason?: string } {
  // Justification is required
  if (!justification || justification.trim().length < 10) {
    return {
      valid: false,
      reason: 'Justification must be at least 10 characters',
    };
  }
  
  // If changing class, additional validation could be added here
  // For now, any change with proper justification is allowed
  
  return { valid: true };
}

/**
 * Calculates composite score from individual metrics
 */
export function calculateCompositeScore(
  battingScore: number,
  bowlingScore: number,
  fieldingScore: number,
  consistencyScore: number
): number {
  const { WEIGHTS } = CLASSIFICATION_THRESHOLDS;
  
  const composite =
    battingScore * WEIGHTS.BATTING +
    bowlingScore * WEIGHTS.BOWLING +
    fieldingScore * WEIGHTS.FIELDING +
    consistencyScore * WEIGHTS.CONSISTENCY;
  
  // Normalize to 0-100 scale
  return Math.min(100, Math.max(0, composite));
}

/**
 * Calculates batting score from metrics (0-100)
 */
export function calculateBattingScore(
  average: number,
  strikeRate: number,
  boundaryPercentage: number
): number {
  // Normalize each metric
  const avgScore = Math.min(100, (average / 50) * 100);  // 50 avg = 100 score
  const srScore = Math.min(100, (strikeRate / 150) * 100);  // 150 SR = 100 score
  const boundaryScore = Math.min(100, boundaryPercentage * 2);  // 50% boundaries = 100 score
  
  return (avgScore * 0.4 + srScore * 0.35 + boundaryScore * 0.25);
}

/**
 * Calculates bowling score from metrics (0-100)
 */
export function calculateBowlingScore(
  average: number,
  economy: number,
  strikeRate: number
): number {
  // Lower is better for bowling metrics, so invert
  const avgScore = Math.max(0, 100 - (average - 20) * 2);  // 20 avg = 100 score
  const econScore = Math.max(0, 100 - (economy - 4) * 10);  // 4 econ = 100 score
  const srScore = Math.max(0, 100 - (strikeRate - 20) * 2);  // 20 SR = 100 score
  
  return (avgScore * 0.35 + econScore * 0.35 + srScore * 0.30);
}

/**
 * Calculates fielding score from metrics (0-100)
 */
export function calculateFieldingScore(
  catchSuccessRate: number,
  fieldingEfficiency: number
): number {
  // Both are already percentages
  return (catchSuccessRate * 0.6 + fieldingEfficiency * 0.4);
}
