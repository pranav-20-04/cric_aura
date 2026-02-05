import { Types } from 'mongoose';
import { TrialRepository, PlayerRepository } from '../../infrastructure/database/repositories/index.js';
import { auditLogger } from '../../infrastructure/audit/index.js';
import { NotFoundError, BusinessRuleError } from '../../shared/errors/index.js';
import { TRIAL_RULES } from '../../shared/constants.js';
import type {
  CreateTrialSessionInput,
  CreateBattingRecordInput,
  CreateBowlingRecordInput,
  CreateFieldingRecordInput,
} from '../../domain/entities/index.js';
import { TrialSessionDTO, TrialSessionWithRecordsDTO, BattingRecordDTO, BowlingRecordDTO, FieldingRecordDTO } from '../dto/index.js';

export class TrialService {
  private trialRepository: TrialRepository;
  private playerRepository: PlayerRepository;

  constructor() {
    this.trialRepository = new TrialRepository();
    this.playerRepository = new PlayerRepository();
  }

  async createTrialSession(
    input: CreateTrialSessionInput,
    recordedBy: string
  ): Promise<TrialSessionDTO> {
    // Verify player exists
    await this.playerRepository.findByIdOrThrow(input.playerId, 'Player');

    const session = await this.trialRepository.create({
      playerId: new Types.ObjectId(input.playerId),
      recordedBy: new Types.ObjectId(recordedBy),
      trialDate: input.trialDate,
      venue: input.venue,
      notes: input.notes,
      isVoided: false,
    });

    await auditLogger.log({
      userId: recordedBy,
      entityType: 'TrialSession',
      entityId: session._id.toString(),
      action: 'CREATE',
      newValue: { playerId: input.playerId, venue: input.venue },
    });

    return this.toSessionDTO(session);
  }

  async getTrialSession(sessionId: string): Promise<TrialSessionWithRecordsDTO> {
    const result = await this.trialRepository.getSessionWithRecords(sessionId);
    if (!result) {
      throw new NotFoundError('TrialSession', sessionId);
    }

    return {
      ...this.toSessionDTO(result.session),
      battingRecords: result.battingRecords.map(r => this.toBattingDTO(r)),
      bowlingRecords: result.bowlingRecords.map(r => this.toBowlingDTO(r)),
      fieldingRecords: result.fieldingRecords.map(r => this.toFieldingDTO(r)),
    };
  }

  async getTrialsForPlayer(playerId: string): Promise<TrialSessionDTO[]> {
    const sessions = await this.trialRepository.findByPlayerId(playerId);
    return sessions.map(s => this.toSessionDTO(s));
  }

  async getTrialCountForPlayer(playerId: string): Promise<number> {
    return this.trialRepository.getTrialCountForPlayer(playerId);
  }

  async addBattingRecord(
    sessionId: string,
    input: CreateBattingRecordInput,
    recordedBy: string
  ): Promise<BattingRecordDTO> {
    const session = await this.trialRepository.findByIdOrThrow(sessionId, 'TrialSession');
    
    // Check if session can still accept records
    this.validateRecordAddition(session);

    const record = await this.trialRepository.addBattingRecord({
      trialSessionId: new Types.ObjectId(sessionId),
      ...input,
    });

    await auditLogger.log({
      userId: recordedBy,
      entityType: 'BattingRecord',
      entityId: record._id.toString(),
      action: 'CREATE',
      newValue: { sessionId, runsScored: input.runsScored },
    });

    return this.toBattingDTO(record);
  }

  async addBowlingRecord(
    sessionId: string,
    input: CreateBowlingRecordInput,
    recordedBy: string
  ): Promise<BowlingRecordDTO> {
    const session = await this.trialRepository.findByIdOrThrow(sessionId, 'TrialSession');
    this.validateRecordAddition(session);

    const record = await this.trialRepository.addBowlingRecord({
      trialSessionId: new Types.ObjectId(sessionId),
      ...input,
    });

    await auditLogger.log({
      userId: recordedBy,
      entityType: 'BowlingRecord',
      entityId: record._id.toString(),
      action: 'CREATE',
      newValue: { sessionId, wicketsTaken: input.wicketsTaken },
    });

    return this.toBowlingDTO(record);
  }

  async addFieldingRecord(
    sessionId: string,
    input: CreateFieldingRecordInput,
    recordedBy: string
  ): Promise<FieldingRecordDTO> {
    const session = await this.trialRepository.findByIdOrThrow(sessionId, 'TrialSession');
    this.validateRecordAddition(session);

    const record = await this.trialRepository.addFieldingRecord({
      trialSessionId: new Types.ObjectId(sessionId),
      ...input,
    });

    await auditLogger.log({
      userId: recordedBy,
      entityType: 'FieldingRecord',
      entityId: record._id.toString(),
      action: 'CREATE',
      newValue: { sessionId, catchesTaken: input.catchesTaken },
    });

    return this.toFieldingDTO(record);
  }

  async voidTrialSession(sessionId: string, voidedBy: string): Promise<TrialSessionDTO> {
    const session = await this.trialRepository.voidSession(sessionId);
    if (!session) {
      throw new NotFoundError('TrialSession', sessionId);
    }

    await auditLogger.log({
      userId: voidedBy,
      entityType: 'TrialSession',
      entityId: sessionId,
      action: 'VOID',
    });

    return this.toSessionDTO(session);
  }

  private validateRecordAddition(session: { createdAt: Date; isVoided: boolean }): void {
    if (session.isVoided) {
      throw new BusinessRuleError('Cannot add records to a voided trial session');
    }

    const hoursSinceCreation = 
      (Date.now() - session.createdAt.getTime()) / (1000 * 60 * 60);
    
    if (hoursSinceCreation > TRIAL_RULES.MAX_HOURS_FOR_RECORD_ADDITION) {
      throw new BusinessRuleError(
        `Records can only be added within ${TRIAL_RULES.MAX_HOURS_FOR_RECORD_ADDITION} hours of session creation`
      );
    }
  }

  private toSessionDTO(session: {
    _id: { toString(): string };
    playerId: { toString(): string };
    recordedBy: { toString(): string };
    trialDate: Date;
    venue: string;
    notes?: string;
    isVoided: boolean;
    createdAt: Date;
  }): TrialSessionDTO {
    return {
      id: session._id.toString(),
      playerId: session.playerId.toString(),
      recordedBy: session.recordedBy.toString(),
      trialDate: session.trialDate.toISOString(),
      venue: session.venue,
      notes: session.notes,
      isVoided: session.isVoided,
      createdAt: session.createdAt.toISOString(),
    };
  }

  private toBattingDTO(record: {
    _id: { toString(): string };
    trialSessionId: { toString(): string };
    ballsFaced: number;
    runsScored: number;
    fours: number;
    sixes: number;
    isOut: boolean;
    dismissalType?: string;
    recordedAt: Date;
  }): BattingRecordDTO {
    return {
      id: record._id.toString(),
      trialSessionId: record.trialSessionId.toString(),
      ballsFaced: record.ballsFaced,
      runsScored: record.runsScored,
      fours: record.fours,
      sixes: record.sixes,
      isOut: record.isOut,
      dismissalType: record.dismissalType,
      recordedAt: record.recordedAt.toISOString(),
    };
  }

  private toBowlingDTO(record: {
    _id: { toString(): string };
    trialSessionId: { toString(): string };
    oversBowled: number;
    runsConceded: number;
    wicketsTaken: number;
    maidens: number;
    wides: number;
    noBalls: number;
    recordedAt: Date;
  }): BowlingRecordDTO {
    return {
      id: record._id.toString(),
      trialSessionId: record.trialSessionId.toString(),
      oversBowled: record.oversBowled,
      runsConceded: record.runsConceded,
      wicketsTaken: record.wicketsTaken,
      maidens: record.maidens,
      wides: record.wides,
      noBalls: record.noBalls,
      recordedAt: record.recordedAt.toISOString(),
    };
  }

  private toFieldingDTO(record: {
    _id: { toString(): string };
    trialSessionId: { toString(): string };
    catchesTaken: number;
    catchesDropped: number;
    runOuts: number;
    stumpings: number;
    recordedAt: Date;
  }): FieldingRecordDTO {
    return {
      id: record._id.toString(),
      trialSessionId: record.trialSessionId.toString(),
      catchesTaken: record.catchesTaken,
      catchesDropped: record.catchesDropped,
      runOuts: record.runOuts,
      stumpings: record.stumpings,
      recordedAt: record.recordedAt.toISOString(),
    };
  }
}
