import { Types } from 'mongoose';
import { AuditLogModel, IAuditLogDocument } from '../database/models/index.js';
import { logger } from '../../config/index.js';

export interface AuditEntry {
  userId?: string;
  entityType: string;
  entityId: string;
  action: string;
  oldValue?: Record<string, unknown>;
  newValue?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
}

export interface RequestContext {
  ipAddress?: string;
  userAgent?: string;
}

/**
 * Immutable audit logger
 * All audit logs are append-only and cannot be modified or deleted
 */
export class AuditLogger {
  /**
   * Log an audit event
   * This operation is fire-and-forget to not block main operations
   */
  async log(entry: AuditEntry): Promise<void> {
    try {
      const auditLog = new AuditLogModel({
        userId: entry.userId ? new Types.ObjectId(entry.userId) : undefined,
        entityType: entry.entityType,
        entityId: new Types.ObjectId(entry.entityId),
        action: entry.action,
        oldValue: entry.oldValue,
        newValue: entry.newValue,
        ipAddress: entry.ipAddress,
        userAgent: entry.userAgent,
        occurredAt: new Date(),
      });

      await auditLog.save();
      
      logger.debug('Audit log created', {
        entityType: entry.entityType,
        entityId: entry.entityId,
        action: entry.action,
      });
    } catch (error) {
      // Log error but don't throw - audit should not fail main operations
      logger.error('Failed to create audit log', { entry, error });
    }
  }

  /**
   * Log with request context
   */
  async logWithContext(
    entry: Omit<AuditEntry, 'ipAddress' | 'userAgent'>,
    context: RequestContext
  ): Promise<void> {
    return this.log({
      ...entry,
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
    });
  }

  /**
   * Query audit logs for an entity
   */
  async getLogsForEntity(
    entityType: string,
    entityId: string,
    limit: number = 50
  ): Promise<IAuditLogDocument[]> {
    return AuditLogModel.find({
      entityType,
      entityId: new Types.ObjectId(entityId),
    })
      .sort({ occurredAt: -1 })
      .limit(limit)
      .exec();
  }

  /**
   * Query audit logs by user
   */
  async getLogsByUser(
    userId: string,
    limit: number = 50
  ): Promise<IAuditLogDocument[]> {
    return AuditLogModel.find({
      userId: new Types.ObjectId(userId),
    })
      .sort({ occurredAt: -1 })
      .limit(limit)
      .exec();
  }

  /**
   * Query audit logs by action
   */
  async getLogsByAction(
    action: string,
    limit: number = 50
  ): Promise<IAuditLogDocument[]> {
    return AuditLogModel.find({ action })
      .sort({ occurredAt: -1 })
      .limit(limit)
      .exec();
  }

  /**
   * Query audit logs with date range
   */
  async getLogsByDateRange(
    startDate: Date,
    endDate: Date,
    limit: number = 100
  ): Promise<IAuditLogDocument[]> {
    return AuditLogModel.find({
      occurredAt: { $gte: startDate, $lte: endDate },
    })
      .sort({ occurredAt: -1 })
      .limit(limit)
      .exec();
  }
}

// Singleton instance
export const auditLogger = new AuditLogger();
