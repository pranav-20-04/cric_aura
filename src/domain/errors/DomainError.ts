/**
 * Domain-specific error for business rule violations
 */
export class DomainError extends Error {
  public readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.code = code;
    this.name = 'DomainError';
    Object.setPrototypeOf(this, DomainError.prototype);
  }
}

/**
 * Thrown when classification rules are violated
 */
export class ClassificationError extends DomainError {
  constructor(message: string) {
    super('CLASSIFICATION_ERROR', message);
    this.name = 'ClassificationError';
    Object.setPrototypeOf(this, ClassificationError.prototype);
  }
}

/**
 * Thrown when auction rules are violated
 */
export class AuctionError extends DomainError {
  constructor(message: string) {
    super('AUCTION_ERROR', message);
    this.name = 'AuctionError';
    Object.setPrototypeOf(this, AuctionError.prototype);
  }
}

/**
 * Thrown when trial data rules are violated
 */
export class TrialDataError extends DomainError {
  constructor(message: string) {
    super('TRIAL_DATA_ERROR', message);
    this.name = 'TrialDataError';
    Object.setPrototypeOf(this, TrialDataError.prototype);
  }
}
