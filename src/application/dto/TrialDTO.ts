import type {
  TrialSession,
  BattingRecord,
  BowlingRecord,
  FieldingRecord,
} from '../../domain/entities/index.js';

export interface TrialSessionDTO {
  id: string;
  playerId: string;
  recordedBy: string;
  trialDate: string;
  venue: string;
  notes?: string;
  isVoided: boolean;
  createdAt: string;
}

export interface BattingRecordDTO {
  id: string;
  trialSessionId: string;
  ballsFaced: number;
  runsScored: number;
  fours: number;
  sixes: number;
  isOut: boolean;
  dismissalType?: string;
  recordedAt: string;
}

export interface BowlingRecordDTO {
  id: string;
  trialSessionId: string;
  oversBowled: number;
  runsConceded: number;
  wicketsTaken: number;
  maidens: number;
  wides: number;
  noBalls: number;
  recordedAt: string;
}

export interface FieldingRecordDTO {
  id: string;
  trialSessionId: string;
  catchesTaken: number;
  catchesDropped: number;
  runOuts: number;
  stumpings: number;
  recordedAt: string;
}

export interface TrialSessionWithRecordsDTO extends TrialSessionDTO {
  battingRecords: BattingRecordDTO[];
  bowlingRecords: BowlingRecordDTO[];
  fieldingRecords: FieldingRecordDTO[];
}

export function toTrialSessionDTO(session: TrialSession): TrialSessionDTO {
  return {
    id: session.id,
    playerId: session.playerId,
    recordedBy: session.recordedBy,
    trialDate: session.trialDate.toISOString(),
    venue: session.venue,
    notes: session.notes,
    isVoided: session.isVoided,
    createdAt: session.createdAt.toISOString(),
  };
}
