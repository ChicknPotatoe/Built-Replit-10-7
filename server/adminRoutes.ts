import { Express, Request, Response, NextFunction } from "express";
import { eq, desc } from "drizzle-orm";
import { z } from "zod";
import { db } from "./db";
import { 
  adminAccounts, 
  featureFlags, 
  adminActivityLog,
  adminSessions,
  type AdminAccount,
  type FeatureFlag,
  insertAdminAccountSchema,
  insertFeatureFlagSchema
} from "@shared/schema";
import { 
  AdminAuthService, 
  requireAdminAuth, 
  requireSuperAdmin
} from "./adminAuth";

// Validation schemas
const adminLoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const createAdminSchema = insertAdminAccountSchema.extend({
  password: z.string().min(8, "Password must be at least 8 characters"),
});

const updateFeatureFlagSchema = z.object({
  enabled: z.boolean(),
  configData: z.any().optional(),
});

export function setupAdminRoutes(app: Express) {
  
  // Admin login
  app.post("/api/admin/login", async (req: Request, res: Response) => {
    try {
      const { email, password } = adminLoginSchema.parse(req.body);
      
      const admin = await AdminAuthService.authenticateAdmin(email, password);
      if (!admin) {
        await AdminAuthService.logActivity(0, "login_failed", "admin_account", email, { email }, req);
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const sessionId = await AdminAuthService.createSession(admin.id);
      
      // Set secure session cookie
      res.cookie('adminSession', sessionId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 24 * 60 * 60 * 1000, // 24 hours
      });

      await AdminAuthService.logActivity(admin.id, "login", "admin_account", admin.id.toString(), null, req);

      res.json({ 
        success: true, 
        admin: { 
          id: admin.id, 
          email: admin.email, 
          name: admin.name, 
          role: admin.role 
        } 
      });
    } catch (error) {
      console.error("Admin login error:", error);
      res.status(400).json({ error: "Invalid request" });
    }
  });

  // Admin logout
  app.post("/api/admin/logout", requireAdminAuth, async (req: Request, res: Response) => {
    try {
      await AdminAuthService.destroySession(req.adminSession!);
      res.clearCookie('adminSession');
      
      await AdminAuthService.logActivity(req.adminUser!.id, "logout", "admin_account", req.adminUser!.id.toString(), null, req);
      
      res.json({ success: true });
    } catch (error) {
      console.error("Admin logout error:", error);
      res.status(500).json({ error: "Logout failed" });
    }
  });

  // Get current admin user
  app.get("/api/admin/me", requireAdminAuth, (req: Request, res: Response) => {
    res.json({
      id: req.adminUser!.id,
      email: req.adminUser!.email,
      name: req.adminUser!.name,
      role: req.adminUser!.role,
    });
  });

  // Create new admin (super admin only)
  app.post("/api/admin/accounts", requireAdminAuth, requireSuperAdmin, async (req: Request, res: Response) => {
    try {
      const data = createAdminSchema.parse(req.body);
      
      // Check if email already exists
      const existingAdmin = await db.select()
        .from(adminAccounts)
        .where(eq(adminAccounts.email, data.email))
        .limit(1);

      if (existingAdmin.length > 0) {
        return res.status(409).json({ error: "Email already exists" });
      }

      const passwordHash = await AdminAuthService.hashPassword(data.password);
      
      const [newAdmin] = await db.insert(adminAccounts).values({
        email: data.email,
        passwordHash,
        name: data.name,
        role: data.role || 'admin',
        createdBy: req.adminUser!.id,
      }).returning();

      await AdminAuthService.logActivity(
        req.adminUser!.id, 
        "create_admin", 
        "admin_account", 
        newAdmin.id.toString(),
        { email: data.email, name: data.name, role: data.role },
        req
      );

      res.status(201).json({
        id: newAdmin.id,
        email: newAdmin.email,
        name: newAdmin.name,
        role: newAdmin.role,
        isActive: newAdmin.isActive,
        createdAt: newAdmin.createdAt,
      });
    } catch (error) {
      console.error("Create admin error:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Validation failed", details: error.errors });
      } else {
        res.status(500).json({ error: "Failed to create admin account" });
      }
    }
  });

  // List all admin accounts (super admin only)
  app.get("/api/admin/accounts", requireAdminAuth, requireSuperAdmin, async (req: Request, res: Response) => {
    try {
      const admins = await db.select({
        id: adminAccounts.id,
        email: adminAccounts.email,
        name: adminAccounts.name,
        role: adminAccounts.role,
        isActive: adminAccounts.isActive,
        lastLoginAt: adminAccounts.lastLoginAt,
        createdAt: adminAccounts.createdAt,
      }).from(adminAccounts).orderBy(desc(adminAccounts.createdAt));

      res.json(admins);
    } catch (error) {
      console.error("List admins error:", error);
      res.status(500).json({ error: "Failed to fetch admin accounts" });
    }
  });

  // Delete admin account (super admin only)
  app.delete("/api/admin/accounts/:id", requireAdminAuth, requireSuperAdmin, async (req: Request, res: Response) => {
    try {
      const adminId = parseInt(req.params.id);
      
      if (adminId === req.adminUser!.id) {
        return res.status(400).json({ error: "Cannot delete your own account" });
      }

      // Check if admin exists
      const targetAdmin = await db.select()
        .from(adminAccounts)
        .where(eq(adminAccounts.id, adminId))
        .limit(1);

      if (!targetAdmin.length) {
        return res.status(404).json({ error: "Admin account not found" });
      }

      // Delete all sessions for this admin
      await db.delete(adminSessions).where(eq(adminSessions.adminId, adminId));
      
      // Delete the admin account
      await db.delete(adminAccounts).where(eq(adminAccounts.id, adminId));

      await AdminAuthService.logActivity(
        req.adminUser!.id,
        "delete_admin",
        "admin_account",
        adminId.toString(),
        { email: targetAdmin[0].email, name: targetAdmin[0].name },
        req
      );

      res.json({ success: true });
    } catch (error) {
      console.error("Delete admin error:", error);
      res.status(500).json({ error: "Failed to delete admin account" });
    }
  });

  // Get all feature flags
  app.get("/api/admin/feature-flags", requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const flags = await db.select().from(featureFlags).orderBy(featureFlags.name);
      res.json(flags);
    } catch (error) {
      console.error("Get feature flags error:", error);
      res.status(500).json({ error: "Failed to fetch feature flags" });
    }
  });

  // Update feature flag
  app.patch("/api/admin/feature-flags/:id", requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const flagId = parseInt(req.params.id);
      const data = updateFeatureFlagSchema.parse(req.body);

      const existingFlag = await db.select()
        .from(featureFlags)
        .where(eq(featureFlags.id, flagId))
        .limit(1);

      if (!existingFlag.length) {
        return res.status(404).json({ error: "Feature flag not found" });
      }

      const [updatedFlag] = await db.update(featureFlags)
        .set({
          enabled: data.enabled,
          configData: data.configData,
          updatedBy: req.adminUser!.id,
          updatedAt: new Date(),
        })
        .where(eq(featureFlags.id, flagId))
        .returning();

      await AdminAuthService.logActivity(
        req.adminUser!.id,
        "update_feature_flag",
        "feature_flag",
        flagId.toString(),
        { 
          key: existingFlag[0].key,
          enabled: data.enabled,
          previousEnabled: existingFlag[0].enabled 
        },
        req
      );

      res.json(updatedFlag);
    } catch (error) {
      console.error("Update feature flag error:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Validation failed", details: error.errors });
      } else {
        res.status(500).json({ error: "Failed to update feature flag" });
      }
    }
  });

  // Get admin activity log
  app.get("/api/admin/activity", requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = (page - 1) * limit;

      const activities = await db.select({
        id: adminActivityLog.id,
        action: adminActivityLog.action,
        targetType: adminActivityLog.targetType,
        targetId: adminActivityLog.targetId,
        details: adminActivityLog.details,
        ipAddress: adminActivityLog.ipAddress,
        createdAt: adminActivityLog.createdAt,
        adminName: adminAccounts.name,
        adminEmail: adminAccounts.email,
      })
        .from(adminActivityLog)
        .innerJoin(adminAccounts, eq(adminActivityLog.adminId, adminAccounts.id))
        .orderBy(desc(adminActivityLog.createdAt))
        .limit(limit)
        .offset(offset);

      res.json(activities);
    } catch (error) {
      console.error("Get activity log error:", error);
      res.status(500).json({ error: "Failed to fetch activity log" });
    }
  });

  // Get public feature flag status (for middleware checks)
  app.get("/api/feature-flags/:key", async (req: Request, res: Response) => {
    try {
      const { key } = req.params;
      
      const flag = await db.select()
        .from(featureFlags)
        .where(eq(featureFlags.key, key))
        .limit(1);

      if (!flag.length) {
        return res.status(404).json({ error: "Feature flag not found" });
      }

      res.json({
        key: flag[0].key,
        enabled: flag[0].enabled,
        configData: flag[0].configData,
      });
    } catch (error) {
      console.error("Get feature flag error:", error);
      res.status(500).json({ error: "Failed to fetch feature flag" });
    }
  });
}