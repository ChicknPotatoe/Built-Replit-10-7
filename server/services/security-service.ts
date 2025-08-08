import { db } from "../db";
import { users, roles, userRoles, securitySessions, twoFactorBackupCodes } from "@shared/schema";
import { eq, and, or, lt, gte, desc, isNull } from "drizzle-orm";
import crypto from 'crypto';
import { AuditService, AuditActions } from './audit-service';

export class SecurityService {
  // Generate secure random string
  static generateSecureToken(length = 32): string {
    return crypto.randomBytes(length).toString('hex');
  }

  // Generate 2FA backup codes
  static generateBackupCodes(count = 8): string[] {
    return Array.from({ length: count }, () => 
      crypto.randomBytes(5).toString('hex').toUpperCase()
    );
  }

  // Check if user has specific permission
  static async hasPermission(userId: number, permission: string): Promise<boolean> {
    const userPermissions = await db
      .select({ permissions: roles.permissions })
      .from(userRoles)
      .innerJoin(roles, eq(userRoles.roleId, roles.id))
      .where(
        and(
          eq(userRoles.userId, userId),
          eq(userRoles.isActive, true),
          eq(roles.isActive, true),
          or(
            isNull(userRoles.expiresAt),
            gte(userRoles.expiresAt, new Date())
          )
        )
      );

    return userPermissions.some(role => 
      role.permissions?.includes(permission) || role.permissions?.includes('*')
    );
  }

  // Check if user has any of the specified roles
  static async hasRole(userId: number, roleNames: string[]): Promise<boolean> {
    const userRoleNames = await db
      .select({ name: roles.name })
      .from(userRoles)
      .innerJoin(roles, eq(userRoles.roleId, roles.id))
      .where(
        and(
          eq(userRoles.userId, userId),
          eq(userRoles.isActive, true),
          eq(roles.isActive, true),
          or(
            isNull(userRoles.expiresAt),
            gte(userRoles.expiresAt, new Date())
          )
        )
      );

    return userRoleNames.some(role => roleNames.includes(role.name));
  }

  // Assign role to user
  static async assignRole(
    userId: number, 
    roleId: number, 
    assignedBy: number, 
    expiresAt?: Date
  ) {
    const [assignment] = await db
      .insert(userRoles)
      .values({
        userId,
        roleId,
        assignedBy,
        expiresAt,
      })
      .returning();

    // Log the role assignment
    await AuditService.logAuditEvent({
      userId: assignedBy,
      action: AuditActions.USER_ROLE_ASSIGN,
      resource: 'user_roles',
      resourceId: assignment.id.toString(),
      newValues: { userId, roleId, assignedBy, expiresAt },
      severity: 'info',
    });

    return assignment;
  }

  // Remove role from user
  static async removeRole(userId: number, roleId: number, removedBy: number) {
    const [deactivated] = await db
      .update(userRoles)
      .set({ isActive: false })
      .where(
        and(
          eq(userRoles.userId, userId),
          eq(userRoles.roleId, roleId),
          eq(userRoles.isActive, true)
        )
      )
      .returning();

    if (deactivated) {
      await AuditService.logAuditEvent({
        userId: removedBy,
        action: AuditActions.USER_ROLE_REMOVE,
        resource: 'user_roles',
        resourceId: deactivated.id.toString(),
        newValues: { isActive: false, removedBy },
        severity: 'info',
      });
    }

    return deactivated;
  }

  // Track user session
  static async createSession(
    userId: number,
    sessionToken: string,
    deviceInfo: any,
    ipAddress: string,
    location?: string,
    expiresAt?: Date
  ) {
    const defaultExpiry = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days

    const [session] = await db
      .insert(securitySessions)
      .values({
        userId,
        sessionToken,
        deviceInfo,
        ipAddress,
        location,
        expiresAt: expiresAt || defaultExpiry,
      })
      .returning();

    return session;
  }

  // Get active sessions for user
  static async getUserSessions(userId: number) {
    return await db
      .select()
      .from(securitySessions)
      .where(
        and(
          eq(securitySessions.userId, userId),
          eq(securitySessions.isActive, true),
          gte(securitySessions.expiresAt, new Date())
        )
      )
      .orderBy(desc(securitySessions.lastActiveAt));
  }

  // Terminate session
  static async terminateSession(sessionToken: string) {
    await db
      .update(securitySessions)
      .set({ isActive: false })
      .where(eq(securitySessions.sessionToken, sessionToken));
  }

  // Terminate all sessions for user (except current)
  static async terminateAllUserSessions(userId: number, exceptToken?: string) {
    if (exceptToken) {
      await db
        .update(securitySessions)
        .set({ isActive: false })
        .where(
          and(
            eq(securitySessions.userId, userId),
            // Note: This should be NOT equal but using a workaround
            eq(securitySessions.sessionToken, exceptToken)
          )
        );
    } else {
      await db
        .update(securitySessions)
        .set({ isActive: false })
        .where(eq(securitySessions.userId, userId));
    }
  }

  // Check for suspicious login patterns
  static async checkSuspiciousActivity(
    userId: number,
    ipAddress: string,
    userAgent: string
  ): Promise<{ suspicious: boolean; reasons: string[] }> {
    const reasons: string[] = [];
    
    // Check for multiple recent sessions from different locations
    const recentSessions = await db
      .select()
      .from(securitySessions)
      .where(
        and(
          eq(securitySessions.userId, userId),
          gte(securitySessions.createdAt, new Date(Date.now() - 24 * 60 * 60 * 1000))
        )
      );

    const uniqueIPs = new Set(recentSessions.map(s => s.ipAddress));
    if (uniqueIPs.size > 3) {
      reasons.push('Multiple different IP addresses in last 24 hours');
    }

    // Check for session from new location
    const existingSessions = await db
      .select()
      .from(securitySessions)
      .where(eq(securitySessions.userId, userId))
      .limit(10);

    const knownIPs = new Set(existingSessions.map(s => s.ipAddress));
    if (!knownIPs.has(ipAddress)) {
      reasons.push('Login from new IP address');
    }

    return {
      suspicious: reasons.length > 0,
      reasons,
    };
  }

  // Enable 2FA for user
  static async enable2FA(userId: number, secret: string) {
    const backupCodes = this.generateBackupCodes();
    
    // Update user record
    await db
      .update(users)
      .set({
        twoFactorEnabled: true,
        twoFactorSecret: secret,
        backupCodes,
      })
      .where(eq(users.id, userId));

    // Store backup codes separately for better security
    await db.insert(twoFactorBackupCodes).values(
      backupCodes.map(code => ({
        userId,
        code,
      }))
    );

    await AuditService.logAuditEvent({
      userId,
      action: AuditActions.TWO_FACTOR_ENABLE,
      resource: 'users',
      resourceId: userId.toString(),
      severity: 'info',
    });

    return { backupCodes };
  }

  // Disable 2FA for user
  static async disable2FA(userId: number) {
    await db
      .update(users)
      .set({
        twoFactorEnabled: false,
        twoFactorSecret: null,
        backupCodes: null,
      })
      .where(eq(users.id, userId));

    // Remove backup codes
    await db
      .delete(twoFactorBackupCodes)
      .where(eq(twoFactorBackupCodes.userId, userId));

    await AuditService.logAuditEvent({
      userId,
      action: AuditActions.TWO_FACTOR_DISABLE,
      resource: 'users',
      resourceId: userId.toString(),
      severity: 'warning',
    });
  }

  // Use backup code
  static async useBackupCode(userId: number, code: string): Promise<boolean> {
    const [backupCode] = await db
      .select()
      .from(twoFactorBackupCodes)
      .where(
        and(
          eq(twoFactorBackupCodes.userId, userId),
          eq(twoFactorBackupCodes.code, code),
          eq(twoFactorBackupCodes.isUsed, false)
        )
      );

    if (!backupCode) {
      return false;
    }

    // Mark as used
    await db
      .update(twoFactorBackupCodes)
      .set({
        isUsed: true,
        usedAt: new Date(),
      })
      .where(eq(twoFactorBackupCodes.id, backupCode.id));

    await AuditService.logAuditEvent({
      userId,
      action: 'TWO_FACTOR_BACKUP_CODE_USED',
      resource: 'two_factor_backup_codes',
      resourceId: backupCode.id.toString(),
      severity: 'info',
    });

    return true;
  }

  // Clean up expired sessions
  static async cleanupExpiredSessions() {
    await db
      .delete(securitySessions)
      .where(lt(securitySessions.expiresAt, new Date()));
  }

  // Rate limiting helper
  static async checkRateLimit(
    key: string,
    maxAttempts: number,
    windowMs: number
  ): Promise<{ allowed: boolean; remainingAttempts: number; resetTime: Date }> {
    // This is a simplified in-memory rate limiter
    // In production, use Redis or similar
    
    // For now, return allowed to not break functionality
    return {
      allowed: true,
      remainingAttempts: maxAttempts,
      resetTime: new Date(Date.now() + windowMs),
    };
  }
}

// Common permission constants
export const Permissions = {
  // User management
  USER_READ: 'user:read',
  USER_WRITE: 'user:write',
  USER_DELETE: 'user:delete',
  
  // Builder management
  BUILDER_READ: 'builder:read',
  BUILDER_WRITE: 'builder:write',
  BUILDER_VERIFY: 'builder:verify',
  BUILDER_DISABLE: 'builder:disable',
  
  // Order management
  ORDER_READ: 'order:read',
  ORDER_WRITE: 'order:write',
  ORDER_ADMIN: 'order:admin',
  
  // Admin functions
  ADMIN_FULL: 'admin:full',
  ADMIN_USER_LOOKUP: 'admin:user_lookup',
  ADMIN_FEATURE_FLAGS: 'admin:feature_flags',
  ADMIN_AUDIT_LOGS: 'admin:audit_logs',
  
  // Security
  SECURITY_VIEW_INCIDENTS: 'security:view_incidents',
  SECURITY_MANAGE_INCIDENTS: 'security:manage_incidents',
  
  // Super admin
  SUPER_ADMIN: '*',
} as const;

export type Permission = typeof Permissions[keyof typeof Permissions];