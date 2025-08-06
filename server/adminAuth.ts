import bcrypt from "bcrypt";
import crypto from "crypto";
import { Request, Response, NextFunction } from "express";
import { eq, and } from "drizzle-orm";
import { db } from "./db";
import { adminAccounts, adminSessions, adminActivityLog } from "@shared/schema";
import type { AdminAccount } from "@shared/schema";

declare global {
  namespace Express {
    interface Request {
      adminUser?: AdminAccount;
      adminSession?: string;
    }
  }
}

export class AdminAuthService {
  private static readonly SESSION_DURATION = 24 * 60 * 60 * 1000; // 24 hours
  private static readonly SALT_ROUNDS = 12;

  static async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, this.SALT_ROUNDS);
  }

  static async verifyPassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  static generateSessionId(): string {
    return crypto.randomBytes(64).toString('hex');
  }

  static async createSession(adminId: number): Promise<string> {
    const sessionId = this.generateSessionId();
    const expiresAt = new Date(Date.now() + this.SESSION_DURATION);

    await db.insert(adminSessions).values({
      id: sessionId,
      adminId,
      data: {},
      expiresAt,
    });

    return sessionId;
  }

  static async validateSession(sessionId: string): Promise<AdminAccount | null> {
    const sessionResults = await db.select({
      admin: adminAccounts,
      session: adminSessions
    })
    .from(adminSessions)
    .innerJoin(adminAccounts, eq(adminSessions.adminId, adminAccounts.id))
    .where(eq(adminSessions.id, sessionId))
    .limit(1);

    if (!sessionResults.length) {
      return null;
    }

    const { admin, session } = sessionResults[0];
    
    if (session.expiresAt < new Date()) {
      // Clean up expired session
      await this.destroySession(sessionId);
      return null;
    }

    return admin;
  }

  static async destroySession(sessionId: string): Promise<void> {
    await db.delete(adminSessions).where(eq(adminSessions.id, sessionId));
  }

  static async logActivity(
    adminId: number,
    action: string,
    targetType?: string,
    targetId?: string,
    details?: any,
    req?: Request
  ): Promise<void> {
    await db.insert(adminActivityLog).values({
      adminId,
      action,
      targetType,
      targetId,
      details,
      ipAddress: req?.ip || req?.socket?.remoteAddress,
      userAgent: req?.get('User-Agent'),
    });
  }

  static async authenticateAdmin(email: string, password: string): Promise<AdminAccount | null> {
    const admins = await db.select()
      .from(adminAccounts)
      .where(and(
        eq(adminAccounts.email, email),
        eq(adminAccounts.isActive, true)
      ))
      .limit(1);

    if (!admins.length) {
      return null;
    }

    const admin = admins[0];
    const isValid = await this.verifyPassword(password, admin.passwordHash);
    if (!isValid) {
      return null;
    }

    // Update last login
    await db.update(adminAccounts)
      .set({ lastLoginAt: new Date() })
      .where(eq(adminAccounts.id, admin.id));

    return admin;
  }
}

// Middleware to require admin authentication
export function requireAdminAuth(req: Request, res: Response, next: NextFunction) {
  const sessionId = req.cookies.adminSession;

  if (!sessionId) {
    return res.status(401).json({ error: "Admin authentication required" });
  }

  AdminAuthService.validateSession(sessionId)
    .then((admin) => {
      if (!admin) {
        res.clearCookie('adminSession');
        return res.status(401).json({ error: "Invalid or expired session" });
      }

      req.adminUser = admin;
      req.adminSession = sessionId;
      next();
    })
    .catch((error) => {
      console.error("Admin auth error:", error);
      res.status(500).json({ error: "Authentication error" });
    });
}

// Middleware to require super admin role
export function requireSuperAdmin(req: Request, res: Response, next: NextFunction) {
  if (req.adminUser?.role !== 'super_admin') {
    return res.status(403).json({ error: "Super admin access required" });
  }
  next();
}