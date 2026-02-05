import { Types } from 'mongoose';
import {
  ClassificationRepository,
  MetricsRepository,
  MLOutputRepository,
  PlayerRepository,
  TrialRepository,
} from '../../infrastructure/database/repositories/index.js';
import { MLClient, type FeatureVector } from '../../infrastructure/ml/index.js';
import { auditLogger } from '../../infrastructure/audit/index.js';
import { NotFoundError, BusinessRuleError } from '../../shared/errors/index.js';
import { PlayerClass, hasEnoughTrialsForClassification, validateClassificationOverride } from '../../domain/index.js';
import type { ClassificationDTO, MLSuggestionDTO, DerivedMetricsDTO, CreateClassificationDTO } from '../dto/index.js';

export class ClassificationService {
  private classificationRepository: ClassificationRepository;
  private metricsRepository: MetricsRepository;
  private mlOutputRepository: MLOutputRepository;
  private playerRepository: PlayerRepository;
  private trialRepository: TrialRepository;
  private mlClient: MLClient;

  constructor() {
    this.classificationRepository = new ClassificationRepository();
    this.metricsRepository = new MetricsRepository();
    this.mlOutputRepository = new MLOutputRepository();
    this.playerRepository = new PlayerRepository();
    this.trialRepository = new TrialRepository();
    this.mlClient = new MLClient();
  }

  async getCurrentClassification(playerId: string): Promise<ClassificationDTO | null> {
    const classification = await this.classificationRepository.findCurrentForPlayer(playerId);
    if (!classification) {
      return null;
    }
    return this.toClassificationDTO(classification);
  }

  async getClassificationHistory(playerId: string): Promise<ClassificationDTO[]> {
    const history = await this.classificationRepository.findHistoryForPlayer(playerId);
    return history.map(c => this.toClassificationDTO(c));
  }

  async getDerivedMetrics(playerId: string): Promise<DerivedMetricsDTO | null> {
    const metrics = await this.metricsRepository.findByPlayerId(playerId);
    if (!metrics) {
      return null;
    }
    return this.toMetricsDTO(metrics);
  }

  async requestMLSuggestion(playerId: string): Promise<MLSuggestionDTO> {
    // Verify player exists
    await this.playerRepository.findByIdOrThrow(playerId, 'Player');

    // Check if player has enough trials
    const trialsCount = await this.trialRepository.getTrialCountForPlayer(playerId);
    if (!hasEnoughTrialsForClassification(trialsCount)) {
      throw new BusinessRuleError(
        `Player needs at least 3 trials for classification. Current: ${trialsCount}`
      );
    }

    // Get or compute metrics
    let metrics = await this.metricsRepository.findByPlayerId(playerId);
    if (!metrics) {
      // Compute metrics if not available
      metrics = await this.computeAndSaveMetrics(playerId);
    }

    if (!metrics) {
      throw new Error('Failed to compute or retrieve metrics');
    }

    // Build feature vector
    const features: FeatureVector = {
      battingAverage: metrics.battingAverage,
      battingStrikeRate: metrics.battingStrikeRate,
      boundaryPercentage: metrics.boundaryPercentage,
      battingConsistency: metrics.battingConsistency,
      bowlingAverage: metrics.bowlingAverage,
      bowlingEconomy: metrics.bowlingEconomy,
      bowlingStrikeRate: metrics.bowlingStrikeRate,
      bowlingConsistency: metrics.bowlingConsistency,
      catchSuccessRate: metrics.catchSuccessRate,
      fieldingEfficiency: metrics.fieldingEfficiency,
      totalTrialsCount: metrics.totalTrialsCount,
    };

    // Get ML prediction
    const prediction = await this.mlClient.predict(playerId, features);

    // Save ML output
    const mlOutput = await this.mlOutputRepository.create({
      playerId: new Types.ObjectId(playerId),
      suggestedClass: prediction.suggestedClass,
      confidenceA: prediction.confidenceScores.A,
      confidenceB: prediction.confidenceScores.B,
      confidenceC: prediction.confidenceScores.C,
      featureVector: features,
      shapExplanation: prediction.explanation,
      modelVersion: prediction.modelVersion,
      modelName: prediction.modelName,
    });

    return {
      playerId,
      suggestedClass: prediction.suggestedClass,
      confidenceScores: prediction.confidenceScores,
      confidenceLevel: prediction.confidenceLevel,
      explanation: prediction.explanation,
      modelVersion: prediction.modelVersion,
      generatedAt: mlOutput.generatedAt.toISOString(),
    };
  }

  async createClassification(
    input: CreateClassificationDTO,
    decidedBy: string
  ): Promise<ClassificationDTO> {
    // Verify player exists
    await this.playerRepository.findByIdOrThrow(input.playerId, 'Player');

    // Get current classification if exists
    const currentClassification = await this.classificationRepository.findCurrentForPlayer(input.playerId);

    // Validate override
    const validation = validateClassificationOverride(
      currentClassification?.finalClass,
      input.finalClass,
      input.justification
    );

    if (!validation.valid) {
      throw new BusinessRuleError(validation.reason!);
    }

    // Create classification
    const classification = await this.classificationRepository.createClassification({
      playerId: new Types.ObjectId(input.playerId),
      decidedBy: new Types.ObjectId(decidedBy),
      mlOutputId: input.mlOutputId ? new Types.ObjectId(input.mlOutputId) : undefined,
      finalClass: input.finalClass,
      previousClass: currentClassification?.finalClass,
      justification: input.justification,
    });

    await auditLogger.log({
      userId: decidedBy,
      entityType: 'Classification',
      entityId: classification._id.toString(),
      action: 'CREATE',
      newValue: {
        playerId: input.playerId,
        finalClass: input.finalClass,
        previousClass: currentClassification?.finalClass,
      },
    });

    return this.toClassificationDTO(classification);
  }

  async getClassDistribution(): Promise<Record<PlayerClass, number>> {
    return this.classificationRepository.getClassDistribution();
  }

  private async computeAndSaveMetrics(playerId: string): Promise<import('../../infrastructure/database/models/index.js').IDerivedMetricsDocument> {
    // Get all records for player
    const [battingRecords, bowlingRecords, fieldingRecords] = await Promise.all([
      this.trialRepository.getBattingRecordsForPlayer(playerId),
      this.trialRepository.getBowlingRecordsForPlayer(playerId),
      this.trialRepository.getFieldingRecordsForPlayer(playerId),
    ]);

    // Calculate batting metrics
    const totalRuns = battingRecords.reduce((sum, r) => sum + r.runsScored, 0);
    const totalDismissals = battingRecords.filter(r => r.isOut).length;
    const totalBalls = battingRecords.reduce((sum, r) => sum + r.ballsFaced, 0);
    const totalBoundaries = battingRecords.reduce((sum, r) => sum + r.fours + r.sixes, 0);

    const battingAverage = totalDismissals > 0 ? totalRuns / totalDismissals : totalRuns;
    const battingStrikeRate = totalBalls > 0 ? (totalRuns / totalBalls) * 100 : 0;
    const boundaryPercentage = totalRuns > 0 ? ((totalBoundaries * 4) / totalRuns) * 100 : 0;

    // Calculate bowling metrics
    const totalOvers = bowlingRecords.reduce((sum, r) => sum + r.oversBowled, 0);
    const totalRunsConceded = bowlingRecords.reduce((sum, r) => sum + r.runsConceded, 0);
    const totalWickets = bowlingRecords.reduce((sum, r) => sum + r.wicketsTaken, 0);

    const bowlingAverage = totalWickets > 0 ? totalRunsConceded / totalWickets : 999;
    const bowlingEconomy = totalOvers > 0 ? totalRunsConceded / totalOvers : 0;
    const bowlingStrikeRate = totalWickets > 0 ? (totalOvers * 6) / totalWickets : 999;

    // Calculate fielding metrics
    const totalCatchAttempts = fieldingRecords.reduce(
      (sum, r) => sum + r.catchesTaken + r.catchesDropped,
      0
    );
    const totalCatchesTaken = fieldingRecords.reduce((sum, r) => sum + r.catchesTaken, 0);

    const catchSuccessRate = totalCatchAttempts > 0 ? (totalCatchesTaken / totalCatchAttempts) * 100 : 0;
    const fieldingEfficiency = 80; // Placeholder - would need more complex calculation

    const trialsCount = await this.trialRepository.getTrialCountForPlayer(playerId);

    const metricsData = {
      battingAverage,
      battingStrikeRate,
      boundaryPercentage,
      battingConsistency: 50, // Placeholder
      bowlingAverage,
      bowlingEconomy,
      bowlingStrikeRate,
      bowlingConsistency: 50, // Placeholder
      catchSuccessRate,
      fieldingEfficiency,
      totalTrialsCount: trialsCount,
      computedAt: new Date(),
    };

    return this.metricsRepository.upsertMetrics(playerId, metricsData);
  }

  private toClassificationDTO(classification: {
    _id: { toString(): string };
    playerId: { toString(): string };
    decidedBy: { toString(): string };
    mlOutputId?: { toString(): string };
    finalClass: PlayerClass;
    previousClass?: PlayerClass;
    justification: string;
    decidedAt: Date;
    isCurrent: boolean;
  }): ClassificationDTO {
    return {
      id: classification._id.toString(),
      playerId: classification.playerId.toString(),
      decidedBy: classification.decidedBy.toString(),
      mlOutputId: classification.mlOutputId?.toString(),
      finalClass: classification.finalClass,
      previousClass: classification.previousClass,
      justification: classification.justification,
      decidedAt: classification.decidedAt.toISOString(),
      isCurrent: classification.isCurrent,
    };
  }

  private toMetricsDTO(metrics: {
    playerId: { toString(): string };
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
    computedAt: Date;
  }): DerivedMetricsDTO {
    return {
      playerId: metrics.playerId.toString(),
      battingAverage: metrics.battingAverage,
      battingStrikeRate: metrics.battingStrikeRate,
      boundaryPercentage: metrics.boundaryPercentage,
      battingConsistency: metrics.battingConsistency,
      bowlingAverage: metrics.bowlingAverage,
      bowlingEconomy: metrics.bowlingEconomy,
      bowlingStrikeRate: metrics.bowlingStrikeRate,
      bowlingConsistency: metrics.bowlingConsistency,
      catchSuccessRate: metrics.catchSuccessRate,
      fieldingEfficiency: metrics.fieldingEfficiency,
      compositeScore: metrics.compositeScore,
      totalTrialsCount: metrics.totalTrialsCount,
      computedAt: metrics.computedAt.toISOString(),
    };
  }
}
