/**
 * Trial Session entity interface
 * Represents a single trial event for a player (IMMUTABLE after creation)
 */
export interface TrialSession {
  id: string;
  playerId: string;
  recordedBy: string;  // User ID of DQ
  trialDate: Date;
  venue: string;
  notes?: string;
  isVoided: boolean;  // Soft delete flag
  createdAt: Date;
}

/**
 * Input for creating a trial session
 */
export interface CreateTrialSessionInput {
  playerId: string;
  trialDate: Date;
  venue: string;
  notes?: string;
}

/**
 * Batting record entity (IMMUTABLE - append only)
 */
export interface BattingRecord {
  id: string;
  trialSessionId: string;
  ballsFaced: number;
  runsScored: number;
  fours: number;
  sixes: number;
  isOut: boolean;
  dismissalType?: string;
  recordedAt: Date;
}

/**
 * Input for adding a batting record
 */
export interface CreateBattingRecordInput {
  ballsFaced: number;
  runsScored: number;
  fours: number;
  sixes: number;
  isOut: boolean;
  dismissalType?: string;
}

/**
 * Bowling record entity (IMMUTABLE - append only)
 */
export interface BowlingRecord {
  id: string;
  trialSessionId: string;
  oversBowled: number;
  runsConceded: number;
  wicketsTaken: number;
  maidens: number;
  wides: number;
  noBalls: number;
  recordedAt: Date;
}

/**
 * Input for adding a bowling record
 */
export interface CreateBowlingRecordInput {
  oversBowled: number;
  runsConceded: number;
  wicketsTaken: number;
  maidens: number;
  wides: number;
  noBalls: number;
}

/**
 * Fielding record entity (IMMUTABLE - append only)
 */
export interface FieldingRecord {
  id: string;
  trialSessionId: string;
  catchesTaken: number;
  catchesDropped: number;
  runOuts: number;
  stumpings: number;  // For wicket keepers
  recordedAt: Date;
}

/**
 * Input for adding a fielding record
 */
export interface CreateFieldingRecordInput {
  catchesTaken: number;
  catchesDropped: number;
  runOuts: number;
  stumpings: number;
}

/**
 * Full trial session with all records
 */
export interface TrialSessionWithRecords extends TrialSession {
  battingRecords: BattingRecord[];
  bowlingRecords: BowlingRecord[];
  fieldingRecords: FieldingRecord[];
}
