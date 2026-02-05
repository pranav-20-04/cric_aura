import { HTTP_STATUS, ERROR_CODES } from '../constants.js';

/**
 * Base application error class
 * All custom errors should extend this class
 */
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly errorCode: string;
  public readonly isOperational: boolean;
  public readonly details?: Record<string, unknown>;

  constructor(
    statusCode: number,
    errorCode: string,
    message: string,
    details?: Record<string, unknown>,
    isOperational: boolean = true
  ) {
    super(message);
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.isOperational = isOperational;
    this.details = details;

    // Maintains proper stack trace for where error was thrown
    Error.captureStackTrace(this, this.constructor);
    
    // Set the prototype explicitly (needed for instanceof to work correctly)
    Object.setPrototypeOf(this, AppError.prototype);
  }

  toJSON(): Record<string, unknown> {
    return {
      error: this.errorCode,
      message: this.message,
      ...(this.details && { details: this.details }),
    };
  }
}

/**
 * Resource not found error (404)
 */
export class NotFoundError extends AppError {
  constructor(resource: string = 'Resource', id?: string) {
    const message = id 
      ? `${resource} with id '${id}' not found`
      : `${resource} not found`;
    super(HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND, message);
    Object.setPrototypeOf(this, NotFoundError.prototype);
  }
}

/**
 * Validation error (400)
 */
export class ValidationError extends AppError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(HTTP_STATUS.BAD_REQUEST, ERROR_CODES.VALIDATION_ERROR, message, details);
    Object.setPrototypeOf(this, ValidationError.prototype);
  }
}

/**
 * Authentication error (401)
 */
export class AuthError extends AppError {
  constructor(message: string = 'Authentication failed') {
    super(HTTP_STATUS.UNAUTHORIZED, ERROR_CODES.AUTHENTICATION_FAILED, message);
    Object.setPrototypeOf(this, AuthError.prototype);
  }
}

/**
 * Authorization/Forbidden error (403)
 */
export class ForbiddenError extends AppError {
  constructor(message: string = 'Access denied') {
    super(HTTP_STATUS.FORBIDDEN, ERROR_CODES.ACCESS_DENIED, message);
    Object.setPrototypeOf(this, ForbiddenError.prototype);
  }
}

/**
 * Business rule violation error (422)
 */
export class BusinessRuleError extends AppError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(HTTP_STATUS.UNPROCESSABLE_ENTITY, ERROR_CODES.BUSINESS_RULE_VIOLATION, message, details);
    Object.setPrototypeOf(this, BusinessRuleError.prototype);
  }
}

/**
 * Conflict error (409) - e.g., duplicate resource
 */
export class ConflictError extends AppError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(HTTP_STATUS.CONFLICT, ERROR_CODES.CONFLICT, message, details);
    Object.setPrototypeOf(this, ConflictError.prototype);
  }
}

/**
 * ML Service error (503)
 */
export class MLServiceError extends AppError {
  constructor(message: string = 'ML service unavailable') {
    super(HTTP_STATUS.SERVICE_UNAVAILABLE, ERROR_CODES.ML_SERVICE_ERROR, message);
    Object.setPrototypeOf(this, MLServiceError.prototype);
  }
}
