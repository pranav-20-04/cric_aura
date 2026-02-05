import { Request, Response, NextFunction } from 'express';
import { AppError } from '../../shared/errors/index.js';
import { logger } from '../../config/index.js';
import { HTTP_STATUS, ERROR_CODES } from '../../shared/constants.js';

/**
 * Global error handling middleware
 * Converts errors to consistent API response format
 */
export function errorHandler(
  error: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  // Log error
  logger.error('Request error', {
    error: {
      message: error.message,
      stack: error.stack,
      name: error.name,
    },
    request: {
      method: req.method,
      path: req.path,
      query: req.query,
      body: req.body,
      userId: req.user?.id,
    },
  });

  // Handle known application errors
  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      success: false,
      error: {
        code: error.errorCode,
        message: error.message,
        details: error.details,
      },
    });
    return;
  }

  // Handle Mongoose validation errors
  if (error.name === 'ValidationError') {
    res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      error: {
        code: ERROR_CODES.VALIDATION_ERROR,
        message: 'Database validation failed',
        details: error.message,
      },
    });
    return;
  }

  // Handle Mongoose CastError (invalid ObjectId)
  if (error.name === 'CastError') {
    res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      error: {
        code: ERROR_CODES.VALIDATION_ERROR,
        message: 'Invalid ID format',
      },
    });
    return;
  }

  // Handle duplicate key errors
  if ((error as any).code === 11000) {
    res.status(HTTP_STATUS.CONFLICT).json({
      success: false,
      error: {
        code: ERROR_CODES.CONFLICT,
        message: 'Duplicate value already exists',
      },
    });
    return;
  }

  // Handle immutability errors from our pre-hooks
  if (error.message.includes('immutable')) {
    res.status(HTTP_STATUS.FORBIDDEN).json({
      success: false,
      error: {
        code: ERROR_CODES.BUSINESS_RULE_VIOLATION,
        message: error.message,
      },
    });
    return;
  }

  // Unknown/unhandled errors
  res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
    success: false,
    error: {
      code: ERROR_CODES.INTERNAL_ERROR,
      message: 'An unexpected error occurred',
    },
  });
}

/**
 * 404 Not Found handler for unknown routes
 */
export function notFoundHandler(req: Request, res: Response): void {
  res.status(HTTP_STATUS.NOT_FOUND).json({
    success: false,
    error: {
      code: ERROR_CODES.NOT_FOUND,
      message: `Route ${req.method} ${req.path} not found`,
    },
  });
}
