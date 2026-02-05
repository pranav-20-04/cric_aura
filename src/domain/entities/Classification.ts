import { PlayerClass } from '../enums/index.js';

/**
 * Classification decision entity
 * Represents a human decision to classify a player
 */
export interface Classification {
  id: string;
  playerId: string;
  decidedBy: string;  // Admin User ID
  mlOutputId?: string;  // Reference to ML suggestion if consulted
  finalClass: PlayerClass;
  previousClass?: PlayerClass;
  justification: string;
  decidedAt: Date;
  isCurrent: boolean;  // Only one active per player
}

/**
 * Input for creating a classification decision
 */
export interface CreateClassificationInput {
  playerId: string;
  finalClass: PlayerClass;
  justification: string;
  mlOutputId?: string;
}

/**
 * ML classification output entity
 * Stores AI suggestions with explanations (versioned)
 */
export interface MLClassificationOutput {
  id: string;
  playerId: string;
  suggestedClass: PlayerClass;
  confidenceA: number;
  confidenceB: number;
  confidenceC: number;
  featureVector: Record<string, number>;  // Frozen input snapshot
  shapExplanation: MLExplanation;
  modelVersion: string;
  modelName: string;
  generatedAt: Date;
}

/**
 * SHAP-based explanation structure
 */
export interface MLExplanation {
  topFactors: FeatureImpact[];
  summary: string;
}

/**
 * Individual feature impact
 */
export interface FeatureImpact {
  feature: string;
  value: number;
  impact: number;
  direction: 'towards_A' | 'towards_B' | 'towards_C';
  description: string;
}

/**
 * Derived metrics for a player (recomputable)
 */
export interface DerivedMetrics {
  id: string;
  playerId: string;
  
  // Batting metrics
  battingAverage: number;
  battingStrikeRate: number;
  boundaryPercentage: number;
  battingConsistency: number;
  
  // Bowling metrics
  bowlingAverage: number;
  bowlingEconomy: number;
  bowlingStrikeRate: number;
  bowlingConsistency: number;
  
  // Fielding metrics
  catchSuccessRate: number;
  fieldingEfficiency: number;
  
  // Meta
  compositeScore: number;
  totalTrialsCount: number;
  computedAt: Date;
  computationVersion: number;
}

/**
 * Confidence level based on probability
 */
export type ConfidenceLevel = 'HIGH' | 'MEDIUM' | 'LOW';

export function getConfidenceLevel(maxProbability: number): ConfidenceLevel {
  if (maxProbability >= 0.8) {
    return 'HIGH';
  }
  if (maxProbability >= 0.6) {
    return 'MEDIUM';
  }
  return 'LOW';
}
