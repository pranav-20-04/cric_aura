import { PlayerClass, AuctionStatus, ListingStatus } from '../../../src/domain/enums/index.js';
import {
  computeSuggestedClass,
  hasEnoughTrialsForClassification,
  validateClassificationOverride,
  validateBid,
  validateAuctionStatusTransition,
} from '../../../src/domain/services/index.js';

describe('Classification Rules', () => {
  describe('computeSuggestedClass', () => {
    it('should return Class A for high composite score', () => {
      const metrics = {
        id: '1',
        playerId: 'player1',
        battingAverage: 50,
        battingStrikeRate: 100,
        boundaryPercentage: 30,
        battingConsistency: 80,
        bowlingAverage: 20,
        bowlingEconomy: 6,
        bowlingStrikeRate: 20,
        bowlingConsistency: 80,
        catchSuccessRate: 90,
        fieldingEfficiency: 85,
        compositeScore: 80,
        totalTrialsCount: 5,
        computedAt: new Date(),
        computationVersion: 1,
      };

      expect(computeSuggestedClass(metrics)).toBe(PlayerClass.A);
    });

    it('should return Class B for medium composite score', () => {
      const metrics = {
        id: '1',
        playerId: 'player1',
        battingAverage: 30,
        battingStrikeRate: 80,
        boundaryPercentage: 20,
        battingConsistency: 60,
        bowlingAverage: 30,
        bowlingEconomy: 8,
        bowlingStrikeRate: 30,
        bowlingConsistency: 60,
        catchSuccessRate: 70,
        fieldingEfficiency: 70,
        compositeScore: 60,
        totalTrialsCount: 5,
        computedAt: new Date(),
        computationVersion: 1,
      };

      expect(computeSuggestedClass(metrics)).toBe(PlayerClass.B);
    });

    it('should return Class C for low composite score', () => {
      const metrics = {
        id: '1',
        playerId: 'player1',
        battingAverage: 20,
        battingStrikeRate: 60,
        boundaryPercentage: 10,
        battingConsistency: 40,
        bowlingAverage: 40,
        bowlingEconomy: 10,
        bowlingStrikeRate: 40,
        bowlingConsistency: 40,
        catchSuccessRate: 50,
        fieldingEfficiency: 50,
        compositeScore: 40,
        totalTrialsCount: 5,
        computedAt: new Date(),
        computationVersion: 1,
      };

      expect(computeSuggestedClass(metrics)).toBe(PlayerClass.C);
    });
  });

  describe('hasEnoughTrialsForClassification', () => {
    it('should return false for less than 3 trials', () => {
      expect(hasEnoughTrialsForClassification(0)).toBe(false);
      expect(hasEnoughTrialsForClassification(1)).toBe(false);
      expect(hasEnoughTrialsForClassification(2)).toBe(false);
    });

    it('should return true for 3 or more trials', () => {
      expect(hasEnoughTrialsForClassification(3)).toBe(true);
      expect(hasEnoughTrialsForClassification(5)).toBe(true);
    });
  });

  describe('validateClassificationOverride', () => {
    it('should reject short justification', () => {
      const result = validateClassificationOverride(
        PlayerClass.B,
        PlayerClass.A,
        'too short'
      );
      expect(result.valid).toBe(false);
    });

    it('should accept valid justification', () => {
      const result = validateClassificationOverride(
        PlayerClass.B,
        PlayerClass.A,
        'This player has shown exceptional performance in recent trials and deserves promotion'
      );
      expect(result.valid).toBe(true);
    });
  });
});

describe('Auction Rules', () => {
  describe('validateAuctionStatusTransition', () => {
    it('should allow DRAFT to OPEN', () => {
      const result = validateAuctionStatusTransition(AuctionStatus.DRAFT, AuctionStatus.OPEN);
      expect(result.valid).toBe(true);
    });

    it('should allow OPEN to IN_PROGRESS', () => {
      const result = validateAuctionStatusTransition(AuctionStatus.OPEN, AuctionStatus.IN_PROGRESS);
      expect(result.valid).toBe(true);
    });

    it('should not allow COMPLETED to DRAFT', () => {
      const result = validateAuctionStatusTransition(AuctionStatus.COMPLETED, AuctionStatus.DRAFT);
      expect(result.valid).toBe(false);
    });

    it('should allow any status to CANCELLED', () => {
      expect(validateAuctionStatusTransition(AuctionStatus.DRAFT, AuctionStatus.CANCELLED).valid).toBe(true);
      expect(validateAuctionStatusTransition(AuctionStatus.OPEN, AuctionStatus.CANCELLED).valid).toBe(true);
      expect(validateAuctionStatusTransition(AuctionStatus.IN_PROGRESS, AuctionStatus.CANCELLED).valid).toBe(true);
    });
  });

  describe('validateBid', () => {
    const baseListing = {
      id: 'listing1',
      auctionId: 'auction1',
      playerId: 'player1',
      playerClass: PlayerClass.A,
      basePrice: 10000,
      status: ListingStatus.ACTIVE,
      listedAt: new Date(),
      updatedAt: new Date(),
    };

    const baseAuction = {
      id: 'auction1',
      name: 'Test Auction',
      auctionDate: new Date(),
      status: AuctionStatus.IN_PROGRESS,
      createdBy: 'admin1',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const baseTeam = {
      id: 'team1',
      name: 'Test Team',
      budgetTotal: 100000,
      budgetRemaining: 50000,
      ownerUserId: 'admin1',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    it('should reject bid when auction not in progress', () => {
      const auction = { ...baseAuction, status: AuctionStatus.OPEN };
      const result = validateBid(baseListing, auction, baseTeam, 15000, undefined);
      expect(result.valid).toBe(false);
    });

    it('should reject bid when listing not active', () => {
      const listing = { ...baseListing, status: ListingStatus.PENDING };
      const result = validateBid(listing, baseAuction, baseTeam, 15000, undefined);
      expect(result.valid).toBe(false);
    });

    it('should reject bid exceeding team budget', () => {
      const result = validateBid(baseListing, baseAuction, baseTeam, 60000, undefined);
      expect(result.valid).toBe(false);
    });

    it('should reject bid below base price', () => {
      const result = validateBid(baseListing, baseAuction, baseTeam, 5000, undefined);
      expect(result.valid).toBe(false);
    });

    it('should accept valid first bid at base price', () => {
      const result = validateBid(baseListing, baseAuction, baseTeam, 10000, undefined);
      expect(result.valid).toBe(true);
    });

    it('should reject bid not meeting increment requirement', () => {
      const result = validateBid(baseListing, baseAuction, baseTeam, 10100, 10000);
      expect(result.valid).toBe(false);
    });

    it('should accept bid meeting increment requirement', () => {
      const result = validateBid(baseListing, baseAuction, baseTeam, 10500, 10000);
      expect(result.valid).toBe(true);
    });
  });
});
