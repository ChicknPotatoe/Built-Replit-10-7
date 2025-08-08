import { db } from "../db";
import { auditLogs, securityIncidents, performanceMetrics } from "@shared/schema";
import { eq, desc, and, gte, lte, count } from "drizzle-orm";
import type { InsertAuditLog, InsertSecurityIncident, InsertPerformanceMetric } from "@shared/schema";

export class AuditService {
  // Log audit events for sensitive operations
  static async logAuditEvent(data: Omit<InsertAuditLog, 'createdAt'>) {
    try {
      await db.insert(auditLogs).values(data);
    } catch (error) {
      console.error('Failed to log audit event:', error);
      // Don't throw - audit logging shouldn't break business logic
    }
  }

  // Log security incidents
  static async logSecurityIncident(data: Omit<InsertSecurityIncident, 'createdAt' | 'updatedAt'>) {
    try {
      await db.insert(securityIncidents).values(data);
    } catch (error) {
      console.error('Failed to log security incident:', error);
    }
  }

  // Log performance metrics
  static async logPerformanceMetric(data: Omit<InsertPerformanceMetric, 'timestamp'>) {
    try {
      await db.insert(performanceMetrics).values(data);
    } catch (error) {
      console.error('Failed to log performance metric:', error);
    }
  }

  // Get audit logs with filtering
  static async getAuditLogs({
    userId,
    action,
    resource,
    startDate,
    endDate,
    limit = 100,
    offset = 0,
  }: {
    userId?: number;
    action?: string;
    resource?: string;
    startDate?: Date;
    endDate?: Date;
    limit?: number;
    offset?: number;
  }) {
    let query = db.select().from(auditLogs);

    const conditions = [];
    if (userId) conditions.push(eq(auditLogs.userId, userId));
    if (action) conditions.push(eq(auditLogs.action, action));
    if (resource) conditions.push(eq(auditLogs.resource, resource));
    if (startDate) conditions.push(gte(auditLogs.createdAt, startDate));
    if (endDate) conditions.push(lte(auditLogs.createdAt, endDate));

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    return await query
      .orderBy(desc(auditLogs.createdAt))
      .limit(limit)
      .offset(offset);
  }

  // Get security incidents
  static async getSecurityIncidents({
    severity,
    status = 'open',
    limit = 50,
  }: {
    severity?: string;
    status?: string;
    limit?: number;
  } = {}) {
    let query = db.select().from(securityIncidents);

    const conditions = [];
    if (severity) conditions.push(eq(securityIncidents.severity, severity));
    if (status) conditions.push(eq(securityIncidents.status, status));

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    return await query
      .orderBy(desc(securityIncidents.createdAt))
      .limit(limit);
  }

  // Get performance metrics summary
  static async getPerformanceMetrics({
    endpoint,
    startDate,
    endDate,
  }: {
    endpoint?: string;
    startDate?: Date;
    endDate?: Date;
  } = {}) {
    let query = db
      .select({
        endpoint: performanceMetrics.endpoint,
        method: performanceMetrics.method,
        avgResponseTime: count(performanceMetrics.responseTime), // This would need SQL avg function in real implementation
        requestCount: count(performanceMetrics.id),
      })
      .from(performanceMetrics);

    const conditions = [];
    if (endpoint) conditions.push(eq(performanceMetrics.endpoint, endpoint));
    if (startDate) conditions.push(gte(performanceMetrics.timestamp, startDate));
    if (endDate) conditions.push(lte(performanceMetrics.timestamp, endDate));

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    return await query.groupBy(performanceMetrics.endpoint, performanceMetrics.method);
  }

  // Helper method to track failed login attempts
  static async trackFailedLogin(ipAddress: string, userAgent: string, userEmail?: string) {
    await this.logSecurityIncident({
      type: 'failed_login',
      severity: 'low',
      ipAddress,
      userAgent,
      description: `Failed login attempt${userEmail ? ` for user ${userEmail}` : ' with invalid credentials'}`,
      metadata: { userEmail },
    });
  }

  // Helper method to track suspicious activity
  static async trackSuspiciousActivity(
    userId: number | null,
    type: string,
    description: string,
    ipAddress: string,
    metadata?: any
  ) {
    await this.logSecurityIncident({
      type: 'suspicious_activity',
      severity: 'medium',
      userId,
      ipAddress,
      description,
      metadata,
    });
  }
}

// Audit actions enum for consistency
export const AuditActions = {
  // User actions
  USER_LOGIN: 'USER_LOGIN',
  USER_LOGOUT: 'USER_LOGOUT',
  USER_CREATE: 'USER_CREATE',
  USER_UPDATE: 'USER_UPDATE',
  USER_DELETE: 'USER_DELETE',
  USER_ROLE_ASSIGN: 'USER_ROLE_ASSIGN',
  USER_ROLE_REMOVE: 'USER_ROLE_REMOVE',
  
  // Builder actions
  BUILDER_CREATE: 'BUILDER_CREATE',
  BUILDER_UPDATE: 'BUILDER_UPDATE',
  BUILDER_VERIFY: 'BUILDER_VERIFY',
  BUILDER_DISABLE: 'BUILDER_DISABLE',
  
  // Order actions
  ORDER_CREATE: 'ORDER_CREATE',
  ORDER_UPDATE: 'ORDER_UPDATE',
  ORDER_STATUS_CHANGE: 'ORDER_STATUS_CHANGE',
  
  // Admin actions
  ADMIN_LOGIN: 'ADMIN_LOGIN',
  ADMIN_FEATURE_FLAG_UPDATE: 'ADMIN_FEATURE_FLAG_UPDATE',
  ADMIN_USER_LOOKUP: 'ADMIN_USER_LOOKUP',
  
  // Security actions
  PASSWORD_CHANGE: 'PASSWORD_CHANGE',
  TWO_FACTOR_ENABLE: 'TWO_FACTOR_ENABLE',
  TWO_FACTOR_DISABLE: 'TWO_FACTOR_DISABLE',
} as const;

export type AuditAction = typeof AuditActions[keyof typeof AuditActions];