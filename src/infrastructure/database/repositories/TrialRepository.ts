import { Types } from 'mongoose';
import {
  TrialSessionModel,
  ITrialSessionDocument,
  BattingRecordModel,
  IBattingRecordDocument,
  BowlingRecordModel,
  IBowlingRecordDocument,
  FieldingRecordModel,
  IFieldingRecordDocument,
} from '../models/index.js';
import { BaseRepository } from './BaseRepository.js';

export class TrialRepository extends BaseRepository<ITrialSessionDocument> {
  constructor() {
    super(TrialSessionModel);
  }

  async findByPlayerId(playerId: string): Promise<ITrialSessionDocument[]> {
    return this.model
      .find({ playerId: new Types.ObjectId(playerId), isVoided: false })
      .sort({ trialDate: -1 })
      .exec();
  }

  async findByRecordedBy(userId: string): Promise<ITrialSessionDocument[]> {
    return this.model
      .find({ recordedBy: new Types.ObjectId(userId) })
      .sort({ createdAt: -1 })
      .exec();
  }

  async voidSession(sessionId: string): Promise<ITrialSessionDocument | null> {
    return this.model.findByIdAndUpdate(
      sessionId,
      { isVoided: true },
      { new: true }
    ).exec();
  }

  async getTrialCountForPlayer(playerId: string): Promise<number> {
    return this.model.countDocuments({
      playerId: new Types.ObjectId(playerId),
      isVoided: false,
    }).exec();
  }

  // Batting Records (append-only)
  async addBattingRecord(data: Partial<IBattingRecordDocument>): Promise<IBattingRecordDocument> {
    const record = new BattingRecordModel(data);
    return record.save();
  }

  async getBattingRecords(sessionId: string): Promise<IBattingRecordDocument[]> {
    return BattingRecordModel.find({
      trialSessionId: new Types.ObjectId(sessionId),
    }).exec();
  }

  async getBattingRecordsForPlayer(playerId: string): Promise<IBattingRecordDocument[]> {
    const sessions = await this.model
      .find({ playerId: new Types.ObjectId(playerId), isVoided: false })
      .select('_id')
      .exec();
    
    const sessionIds = sessions.map(s => s._id);
    return BattingRecordModel.find({
      trialSessionId: { $in: sessionIds },
    }).exec();
  }

  // Bowling Records (append-only)
  async addBowlingRecord(data: Partial<IBowlingRecordDocument>): Promise<IBowlingRecordDocument> {
    const record = new BowlingRecordModel(data);
    return record.save();
  }

  async getBowlingRecords(sessionId: string): Promise<IBowlingRecordDocument[]> {
    return BowlingRecordModel.find({
      trialSessionId: new Types.ObjectId(sessionId),
    }).exec();
  }

  async getBowlingRecordsForPlayer(playerId: string): Promise<IBowlingRecordDocument[]> {
    const sessions = await this.model
      .find({ playerId: new Types.ObjectId(playerId), isVoided: false })
      .select('_id')
      .exec();
    
    const sessionIds = sessions.map(s => s._id);
    return BowlingRecordModel.find({
      trialSessionId: { $in: sessionIds },
    }).exec();
  }

  // Fielding Records (append-only)
  async addFieldingRecord(data: Partial<IFieldingRecordDocument>): Promise<IFieldingRecordDocument> {
    const record = new FieldingRecordModel(data);
    return record.save();
  }

  async getFieldingRecords(sessionId: string): Promise<IFieldingRecordDocument[]> {
    return FieldingRecordModel.find({
      trialSessionId: new Types.ObjectId(sessionId),
    }).exec();
  }

  async getFieldingRecordsForPlayer(playerId: string): Promise<IFieldingRecordDocument[]> {
    const sessions = await this.model
      .find({ playerId: new Types.ObjectId(playerId), isVoided: false })
      .select('_id')
      .exec();
    
    const sessionIds = sessions.map(s => s._id);
    return FieldingRecordModel.find({
      trialSessionId: { $in: sessionIds },
    }).exec();
  }

  // Get full session with all records
  async getSessionWithRecords(sessionId: string): Promise<{
    session: ITrialSessionDocument;
    battingRecords: IBattingRecordDocument[];
    bowlingRecords: IBowlingRecordDocument[];
    fieldingRecords: IFieldingRecordDocument[];
  } | null> {
    const session = await this.findById(sessionId);
    if (!session) {
      return null;
    }

    const [battingRecords, bowlingRecords, fieldingRecords] = await Promise.all([
      this.getBattingRecords(sessionId),
      this.getBowlingRecords(sessionId),
      this.getFieldingRecords(sessionId),
    ]);

    return { session, battingRecords, bowlingRecords, fieldingRecords };
  }
}
