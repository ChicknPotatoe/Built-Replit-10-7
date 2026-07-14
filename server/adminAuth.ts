import bcrypt from "bcrypt";
import crypto from "crypto";
import { Request, Response, NextFunction } from "express";
import { pool } from "./db";

export interface AdminAccount {
  id: number;
  email: string;
  name: string;
  role: string;
  is_active: boolean;
  last_login_at: Date | null;
  created_at: Date | null;
}

declare global {
  namespace Express {
    interface Request {
      adminUser?: AdminAccount;
      adminSession?: string;
    }
  }
}

export async function syncAdminPassword(): Promise<void> {
  const hash = process.env.ADMIN_PASSWORD_HASH;
  if (!hash) return;
  try {
    await pool.query(
      `UPDATE admin_accounts SET password_hash = $1 WHERE email = 'admin@buildinbyfor.com'`,
      [hash]
    );
    console.log("[admin] Password synced from ADMIN_PASSWORD_HASH env var");
  } catch (e) {
    console.error("[admin] Failed to sync password:", e);
  }
}

export class AdminAuthService {
  private static readonly SESSION_DURATION = 24 * 60 * 60 * 1000;
  private static readonly SALT_ROUNDS = 12;

  static async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, this.SALT_ROUNDS);
  }

  static async verifyPassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  static generateSessionId(): string {
    return crypto.randomBytes(64).toString("hex");
  }

  static async createSession(adminId: number): Promise<string> {
    const sessionId = this.generateSessionId();
    const expiresAt = new Date(Date.now() + this.SESSION_DURATION);
    await pool.query(
      `INSERT INTO admin_sessions (id, admin_id, data, expires_at)
       VALUES ($1, $2, $3, $4)`,
      [sessionId, adminId, {}, expiresAt]
    );
    return sessionId;
  }

  static async validateSession(sessionId: string): Promise<AdminAccount | null> {
    const { rows } = await pool.query(
      `SELECT a.id, a.email, a.name, a.role, a.is_active, a.last_login_at, a.created_at,
              s.expires_at
       FROM admin_sessions s
       JOIN admin_accounts a ON a.id = s.admin_id
       WHERE s.id = $1
       LIMIT 1`,
      [sessionId]
    );
    if (!rows.length) return null;
    const row = rows[0];
    if (new Date(row.expires_at) < new Date()) {
      await this.destroySession(sessionId);
      return null;
    }
    return row as AdminAccount;
  }

  static async destroySession(sessionId: string): Promise<void> {
    await pool.query(`DELETE FROM admin_sessions WHERE id = $1`, [sessionId]);
  }

  static async logActivity(
    adminId: number,
    action: string,
    targetType?: string,
    targetId?: string,
    details?: any,
    req?: Request
  ): Promise<void> {
    try {
      await pool.query(
        `INSERT INTO admin_activity_log (admin_id, action, target_type, target_id, details, ip_address, user_agent)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          adminId,
          action,
          targetType ?? null,
          targetId ?? null,
          details ? JSON.stringify(details) : null,
          req?.ip ?? req?.socket?.remoteAddress ?? null,
          req?.get("User-Agent") ?? null,
        ]
      );
    } catch (e) {
      // Non-fatal — don't let logging failures block the response
      console.error("Failed to log admin activity:", e);
    }
  }

  static async authenticateAdmin(email: string, password: string): Promise<AdminAccount | null> {
    const { rows } = await pool.query(
      `SELECT id, email, password_hash, name, role, is_active, last_login_at, created_at
       FROM admin_accounts
       WHERE email = $1 AND is_active = true
       LIMIT 1`,
      [email]
    );
    if (!rows.length) return null;

    const row = rows[0];
    const isValid = await this.verifyPassword(password, row.password_hash);
    if (!isValid) return null;

    await pool.query(
      `UPDATE admin_accounts SET last_login_at = NOW() WHERE id = $1`,
      [row.id]
    );

    return row as AdminAccount;
  }
}

export function requireAdminAuth(req: Request, res: Response, next: NextFunction) {
  const sessionId = req.cookies?.adminSession;
  if (!sessionId) {
    return res.status(401).json({ error: "Admin authentication required" });
  }

  AdminAuthService.validateSession(sessionId)
    .then((admin) => {
      if (!admin) {
        res.clearCookie("adminSession");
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

export function requireSuperAdmin(req: Request, res: Response, next: NextFunction) {
  if (req.adminUser?.role !== "super_admin") {
    return res.status(403).json({ error: "Super admin access required" });
  }
  next();
}
