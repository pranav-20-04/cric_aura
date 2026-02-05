import axios, { AxiosInstance } from 'axios';
import { config, logger } from '../../config/index.js';
import { MLServiceError } from '../../shared/errors/index.js';
import { PlayerClass, getConfidenceLevel, ConfidenceLevel } from '../../domain/index.js';

export interface FeatureVector {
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
  totalTrialsCount: number;
  [key: string]: number;
}

export interface FeatureImpact {
  feature: string;
  value: number;
  impact: number;
  direction: 'towards_A' | 'towards_B' | 'towards_C';
  description: string;
}

export interface MLPredictionResult {
  suggestedClass: PlayerClass;
  confidenceScores: {
    A: number;
    B: number;
    C: number;
  };
  confidenceLevel: ConfidenceLevel;
  explanation: {
    topFactors: FeatureImpact[];
    summary: string;
  };
  modelVersion: string;
  modelName: string;
}

export interface ModelInfo {
  version: string;
  name: string;
  isActive: boolean;
  trainedAt: string;
}

/**
 * HTTP client for communicating with Python ML service
 */
export class MLClient {
  private client: AxiosInstance;
  private serviceUrl: string;

  constructor() {
    this.serviceUrl = config.mlServiceUrl;
    this.client = axios.create({
      baseURL: this.serviceUrl,
      timeout: 30000, // 30 seconds for ML predictions
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  async healthCheck(): Promise<boolean> {
    try {
      const response = await this.client.get('/health');
      return response.status === 200;
    } catch (error) {
      logger.warn('ML service health check failed', { error });
      return false;
    }
  }

  async predict(playerId: string, features: FeatureVector): Promise<MLPredictionResult> {
    try {
      const response = await this.client.post('/predict', {
        player_id: playerId,
        features,
      });

      const data = response.data;

      // Map Python response to TypeScript interface
      const confidenceScores = {
        A: data.confidence_scores.A,
        B: data.confidence_scores.B,
        C: data.confidence_scores.C,
      };

      const maxConfidence = Math.max(
        confidenceScores.A,
        confidenceScores.B,
        confidenceScores.C
      );

      return {
        suggestedClass: data.suggested_class as PlayerClass,
        confidenceScores,
        confidenceLevel: getConfidenceLevel(maxConfidence),
        explanation: {
          topFactors: data.shap_explanation.top_factors.map((f: Record<string, unknown>) => ({
            feature: f.feature as string,
            value: f.value as number,
            impact: f.impact as number,
            direction: f.direction as FeatureImpact['direction'],
            description: f.description as string,
          })),
          summary: data.shap_explanation.summary,
        },
        modelVersion: data.model_version,
        modelName: data.model_name || 'player_classifier',
      };
    } catch (error) {
      logger.error('ML prediction failed', { playerId, error });
      throw new MLServiceError('Failed to get ML prediction');
    }
  }

  async getActiveModel(): Promise<ModelInfo> {
    try {
      const response = await this.client.get('/models/active');
      return {
        version: response.data.version,
        name: response.data.name,
        isActive: true,
        trainedAt: response.data.trained_at,
      };
    } catch (error) {
      logger.error('Failed to get active model info', { error });
      throw new MLServiceError('Failed to get model information');
    }
  }

  async listModels(): Promise<ModelInfo[]> {
    try {
      const response = await this.client.get('/models');
      return response.data.models.map((m: Record<string, unknown>) => ({
        version: m.version,
        name: m.name,
        isActive: m.is_active,
        trainedAt: m.trained_at,
      }));
    } catch (error) {
      logger.error('Failed to list models', { error });
      throw new MLServiceError('Failed to list models');
    }
  }
}
