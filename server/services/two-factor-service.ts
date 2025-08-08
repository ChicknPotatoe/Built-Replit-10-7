import crypto from 'crypto';
import { authenticator } from 'otplib';
import * as QRCode from 'qrcode';
import { SecurityService } from './security-service';
import { AuditService, AuditActions } from './audit-service';

export class TwoFactorService {
  private static readonly APP_NAME = 'Built In By For';
  private static readonly ISSUER = 'builtin.by.for';

  // Generate a new secret for 2FA
  static generateSecret(): string {
    return authenticator.generateSecret();
  }

  // Generate QR code for TOTP setup
  static async generateQRCode(email: string, secret: string): Promise<string> {
    const otpAuthUrl = authenticator.keyuri(
      email,
      this.ISSUER,
      secret
    );

    try {
      return await QRCode.toDataURL(otpAuthUrl);
    } catch (error) {
      throw new Error('Failed to generate QR code');
    }
  }

  // Verify TOTP token
  static verifyToken(token: string, secret: string, window: number = 1): boolean {
    try {
      return authenticator.verify({
        token,
        secret,
        window, // Allow tokens from previous/next time window
      });
    } catch (error) {
      return false;
    }
  }

  // Setup 2FA for a user
  static async setup2FA(userId: number, email: string) {
    const secret = this.generateSecret();
    const qrCode = await this.generateQRCode(email, secret);

    return {
      secret,
      qrCode,
      backupCodes: SecurityService.generateBackupCodes(),
    };
  }

  // Enable 2FA after verification
  static async enable2FA(userId: number, secret: string, token: string) {
    // Verify the token before enabling
    if (!this.verifyToken(token, secret)) {
      throw new Error('Invalid verification code');
    }

    const result = await SecurityService.enable2FA(userId, secret);
    
    await AuditService.logAuditEvent({
      userId,
      action: AuditActions.TWO_FACTOR_ENABLE,
      resource: 'users',
      resourceId: userId.toString(),
      severity: 'info',
      metadata: { method: '2fa_setup' },
    });

    return result;
  }

  // Disable 2FA
  static async disable2FA(userId: number, currentPassword?: string, token?: string) {
    // In production, you'd want to verify current password or 2FA token
    // For now, we'll just log the action
    
    await SecurityService.disable2FA(userId);
    
    await AuditService.logAuditEvent({
      userId,
      action: AuditActions.TWO_FACTOR_DISABLE,
      resource: 'users',
      resourceId: userId.toString(),
      severity: 'warning',
      metadata: { method: '2fa_disable' },
    });
  }

  // Verify 2FA during login
  static async verifyLogin2FA(
    userId: number,
    token: string,
    secret: string,
    ipAddress: string
  ): Promise<{ success: boolean; method: 'totp' | 'backup' | null }> {
    // Try TOTP first
    if (this.verifyToken(token, secret)) {
      await AuditService.logAuditEvent({
        userId,
        action: 'TWO_FACTOR_LOGIN_SUCCESS',
        resource: 'auth',
        resourceId: userId.toString(),
        severity: 'info',
        ipAddress,
        metadata: { method: 'totp' },
      });
      return { success: true, method: 'totp' };
    }

    // Try backup code
    const backupCodeUsed = await SecurityService.useBackupCode(userId, token);
    if (backupCodeUsed) {
      await AuditService.logAuditEvent({
        userId,
        action: 'TWO_FACTOR_LOGIN_SUCCESS',
        resource: 'auth',
        resourceId: userId.toString(),
        severity: 'info',
        ipAddress,
        metadata: { method: 'backup_code' },
      });
      return { success: true, method: 'backup' };
    }

    // Failed verification
    await AuditService.logAuditEvent({
      userId,
      action: 'TWO_FACTOR_LOGIN_FAILED',
      resource: 'auth',
      resourceId: userId.toString(),
      severity: 'warning',
      ipAddress,
      metadata: { method: 'failed' },
    });

    return { success: false, method: null };
  }

  // Generate new backup codes
  static async generateNewBackupCodes(userId: number): Promise<string[]> {
    const backupCodes = SecurityService.generateBackupCodes();
    
    // This would need to be implemented in SecurityService
    // For now, just log the action
    await AuditService.logAuditEvent({
      userId,
      action: 'TWO_FACTOR_BACKUP_CODES_REGENERATED',
      resource: 'users',
      resourceId: userId.toString(),
      severity: 'info',
    });

    return backupCodes;
  }

  // Check if user has 2FA enabled
  static async is2FAEnabled(userId: number): Promise<boolean> {
    // This would need to query the database
    // For now, return false as a placeholder
    return false;
  }

  // Recovery options for users who lost access
  static async initiate2FARecovery(userId: number, email: string, ipAddress: string) {
    // Generate recovery token
    const recoveryToken = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    await AuditService.logAuditEvent({
      userId,
      action: 'TWO_FACTOR_RECOVERY_INITIATED',
      resource: 'auth',
      resourceId: userId.toString(),
      severity: 'warning',
      ipAddress,
      metadata: { email, recoveryToken },
    });

    // In production, you'd:
    // 1. Store the recovery token in the database
    // 2. Send recovery email to the user
    // 3. Require additional verification (ID, security questions, etc.)

    return {
      recoveryToken,
      expiresAt,
      message: 'Recovery email sent. Please check your inbox.',
    };
  }

  // Complete 2FA recovery
  static async complete2FARecovery(
    recoveryToken: string,
    newPassword?: string,
    ipAddress?: string
  ) {
    // In production, you'd:
    // 1. Verify the recovery token
    // 2. Optionally reset password
    // 3. Disable 2FA temporarily
    // 4. Force user to re-setup 2FA
    // 5. Invalidate all sessions
    
    await AuditService.logAuditEvent({
      action: 'TWO_FACTOR_RECOVERY_COMPLETED',
      resource: 'auth',
      severity: 'warning',
      ipAddress,
      metadata: { recoveryToken },
    });

    return {
      success: true,
      message: 'Recovery completed. Please setup 2FA again.',
    };
  }

  // Admin function to disable 2FA for a user (emergency)
  static async adminDisable2FA(
    adminUserId: number,
    targetUserId: number,
    reason: string,
    ipAddress: string
  ) {
    await SecurityService.disable2FA(targetUserId);

    await AuditService.logAuditEvent({
      userId: adminUserId,
      action: 'ADMIN_TWO_FACTOR_DISABLE',
      resource: 'users',
      resourceId: targetUserId.toString(),
      severity: 'critical',
      ipAddress,
      metadata: { reason, targetUserId },
    });

    // Also log a security incident
    await AuditService.logSecurityIncident({
      type: 'admin_2fa_disable',
      severity: 'high',
      userId: targetUserId,
      ipAddress,
      description: `Admin ${adminUserId} disabled 2FA for user ${targetUserId}: ${reason}`,
      metadata: { adminUserId, reason },
    });
  }

  // Validate backup codes format
  static isValidBackupCodeFormat(code: string): boolean {
    // Backup codes should be 8-10 character alphanumeric strings
    return /^[A-Z0-9]{8,10}$/.test(code.toUpperCase());
  }

  // Rate limiting for 2FA attempts
  private static attemptCounts = new Map<number, { count: number; resetTime: number }>();

  static checkRateLimit(userId: number): { allowed: boolean; remainingAttempts: number } {
    const now = Date.now();
    const maxAttempts = 5;
    const windowMs = 15 * 60 * 1000; // 15 minutes

    let attempts = this.attemptCounts.get(userId);
    if (!attempts || attempts.resetTime <= now) {
      attempts = { count: 0, resetTime: now + windowMs };
      this.attemptCounts.set(userId, attempts);
    }

    const allowed = attempts.count < maxAttempts;
    const remainingAttempts = Math.max(0, maxAttempts - attempts.count);

    if (allowed) {
      attempts.count++;
    }

    return { allowed, remainingAttempts };
  }
}

// Export types for frontend
export interface TwoFactorSetupData {
  secret: string;
  qrCode: string;
  backupCodes: string[];
}

export interface TwoFactorVerificationResult {
  success: boolean;
  method: 'totp' | 'backup' | null;
  remainingAttempts?: number;
}