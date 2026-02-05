/**
 * Team entity interface
 * Represents a team participating in auctions
 */
export interface Team {
  id: string;
  name: string;
  budgetTotal: number;
  budgetRemaining: number;
  ownerUserId: string;  // Admin user who owns this team
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Input for creating a team
 */
export interface CreateTeamInput {
  name: string;
  budgetTotal: number;
  ownerUserId: string;
}

/**
 * Input for updating a team
 */
export interface UpdateTeamInput {
  name?: string;
  budgetTotal?: number;
  budgetRemaining?: number;
}

/**
 * Team summary with acquired players count
 */
export interface TeamWithStats extends Team {
  acquiredPlayersCount: number;
  totalSpent: number;
}
