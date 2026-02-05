import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../../application/services/index.js';
import { Role, hasHigherOrEqualRole } from '../../domain/enums/index.js';
import { AuthError, ForbiddenError } from '../../shared/errors/index.js';
import type { AuthenticatedUser } from '../../domain/entities/index.js';

// Extend Express Request to include user
declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

const authService = new AuthService();

/**
 * JWT authentication middleware
 * Validates Bearer token and attaches user to request
 */
export function authenticate(req: Request, _res: Response, next: NextFunction): void {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      throw new AuthError('No authorization header provided');
    }

    if (!authHeader.startsWith('Bearer ')) {
      throw new AuthError('Invalid authorization format. Use: Bearer <token>');
    }

    const token = authHeader.slice(7);
    const user = authService.verifyToken(token);
    
    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}

/**
 * Role-based authorization middleware
 * Requires authenticate middleware to run first
 */
export function requireRole(...allowedRoles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      if (!req.user) {
        throw new AuthError('Authentication required');
      }

      const hasRole = allowedRoles.some(role => req.user!.role === role);
      
      if (!hasRole) {
        throw new ForbiddenError(
          `Access denied. Required roles: ${allowedRoles.join(', ')}`
        );
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}

/**
 * Minimum role level middleware
 * User must have at least the specified role level in hierarchy
 */
export function requireMinRole(minRole: Role) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      if (!req.user) {
        throw new AuthError('Authentication required');
      }

      if (!hasHigherOrEqualRole(req.user.role, minRole)) {
        throw new ForbiddenError(
          `Access denied. Minimum role required: ${minRole}`
        );
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}

/**
 * Ensures user is accessing their own data or is an ADMIN/DQ
 * For players, req.user.playerId must match the requested resource's owner
 */
export function ensureSelfOrAdmin(idParamName: string = 'playerId') {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      if (!req.user) {
        throw new AuthError('Authentication required');
      }

      const { role, playerId: userPlayerId } = req.user;

      // Admins and DQ operators bypass the self-check
      if (role === Role.ADMIN || role === Role.DQ) {
        return next();
      }

      const requestedId = req.params[idParamName];

      if (role === Role.PLAYER && userPlayerId === requestedId) {
        return next();
      }

      throw new ForbiddenError('Access denied. You can only access your own data.');
    } catch (error) {
      next(error);
    }
  };
}

/**
 * Optional authentication middleware
 * Attaches user if token is valid, but doesn't require it
 */
export function optionalAuth(req: Request, _res: Response, next: NextFunction): void {
  try {
    const authHeader = req.headers.authorization;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.slice(7);
      try {
        req.user = authService.verifyToken(token);
      } catch {
        // Token invalid, but optional so continue
      }
    }
    
    next();
  } catch (error) {
    next(error);
  }
}
