import type { PlayerClass, ConfidenceLevel } from '../../domain/index.js';

export interface ClassificationDTO {
  id: string;
  playerId: string;
  decidedBy: string;
  mlOutputId?: string;
  finalClass: PlayerClass;
  previousClass?: PlayerClass;
  justification: string;
  decidedAt: string;
  isCurrent: boolean;
}

export interface DerivedMetricsDTO {
  playerId: string;
  battingAverage: number;
  battingStrikeRate: number;
  boundaryPercentage: number;
  battingConsistency: number;
  bowlingAverage: number;
  bowlingEconomy: number;
  bowlingStrikeRate: number;
  bowlingConsistency: number;
  catchSuccessRate: number;
  fieldingEfficiency: number;
  compositeScore: number;
  totalTrialsCount: number;
  computedAt: string;
}

export interface MLSuggestionDTO {
  playerId: string;
  suggestedClass: PlayerClass;
  confidenceScores: {
    A: number;
    B: number;
    C: number;
  };
  confidenceLevel: ConfidenceLevel;
  explanation: {
    topFactors: Array<{
      feature: string;
      value: number;
      impact: number;
      direction: string;
      description: string;
    }>;
    summary: string;
  };
  modelVersion: string;
  generatedAt: string;
}

export interface CreateClassificationDTO {
  playerId: string;
  finalClass: PlayerClass;
  justification: string;
  mlOutputId?: string;
}
