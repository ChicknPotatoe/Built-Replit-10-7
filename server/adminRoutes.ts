import { Express, Request, Response, NextFunction } from "express";
import { eq, desc } from "drizzle-orm";
import { z } from "zod";
import { db } from "./db";
import { 
  adminAccounts, 
  featureFlags, 
  adminActivityLog,
  adminSessions,
  adminTasks,
  siteUsageLog,
  type AdminAccount,
  type FeatureFlag,
  type AdminTask,
  type SiteUsageLog,
  insertAdminAccountSchema,
  insertFeatureFlagSchema
} from "@shared/schema";
import { 
  AdminAuthService, 
  requireAdminAuth, 
  requireSuperAdmin
} from "./adminAuth";
import { AnalyticsService } from "./analyticsService";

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
        // Don't log failed login attempts to avoid foreign key issues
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

  // Analytics and Tracking Endpoints

  // Get comprehensive dashboard data
  app.get("/api/admin/dashboard", requireAdminAuth, async (req: Request, res: Response) => {
    try {
      // Get comprehensive metrics from analytics service
      const metrics = await AnalyticsService.getDashboardMetrics(30);
      const recentActivity = await AnalyticsService.getRecentActivity(25);
      const pendingTasks = await AnalyticsService.getPendingTasks(15);
      
      // Basic admin counts
      const totalAdmins = await db.select().from(adminAccounts);
      const totalFlags = await db.select().from(featureFlags);
      
      const recentAdminActivity = await db
        .select()
        .from(adminActivityLog)
        .orderBy(desc(adminActivityLog.createdAt))
        .limit(10);

      res.json({
        stats: {
          // User metrics
          userRegistrations: metrics.userRegistrations,
          builderRegistrations: metrics.builderRegistrations,
          activeUsers: metrics.activeUsers,
          // Order metrics
          ordersCreated: metrics.ordersCreated,
          ordersCompleted: metrics.ordersCompleted,
          // Admin metrics
          totalAdmins: totalAdmins.length,
          totalFlags: totalFlags.length,
          pendingTasks: metrics.pendingTasks,
          // Marketplace metrics
          marketplaceListings: metrics.marketplaceListings,
          marketplaceSales: metrics.marketplaceSales,
        },
        recentActivity,
        pendingTasks,
        recentAdminActivity
      });
    } catch (error) {
      console.error("Dashboard error:", error);
      res.status(500).json({ error: "Failed to load dashboard data" });
    }
  });

  // Get detailed usage analytics
  app.get("/api/admin/analytics", requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const days = parseInt(req.query.days as string) || 30;
      const metrics = await AnalyticsService.getDashboardMetrics(days);
      
      res.json({
        period: `${days} days`,
        metrics
      });
    } catch (error) {
      console.error("Analytics error:", error);
      res.status(500).json({ error: "Failed to load analytics" });
    }
  });

  // Get task management endpoints
  app.get("/api/admin/tasks", requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const status = req.query.status as string || 'pending';
      const limit = parseInt(req.query.limit as string) || 50;
      
      let tasks;
      if (status === 'all') {
        tasks = await db
          .select()
          .from(adminTasks)
          .orderBy(desc(adminTasks.createdAt))
          .limit(limit);
      } else {
        tasks = await db
          .select()
          .from(adminTasks)
          .where(eq(adminTasks.status, status))
          .orderBy(desc(adminTasks.createdAt))
          .limit(limit);
      }

      res.json({ tasks });
    } catch (error) {
      console.error("Tasks error:", error);
      res.status(500).json({ error: "Failed to load tasks" });
    }
  });

  // Complete a task
  app.post("/api/admin/tasks/:id/complete", requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const taskId = parseInt(req.params.id);
      const { notes } = req.body;
      const admin = req.adminUser as AdminAccount;

      await AnalyticsService.completeTask(taskId, admin.id, notes);
      await AdminAuthService.logActivity(
        admin.id, 
        "complete_task", 
        "admin_task", 
        taskId.toString(), 
        { taskId, notes }, 
        req
      );

      res.json({ success: true });
    } catch (error) {
      console.error("Complete task error:", error);
      res.status(500).json({ error: "Failed to complete task" });
    }
  });

  // Create a new task
  app.post("/api/admin/tasks", requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const { taskType, title, description, priority, userId, builderId, orderId, assignedTo, dueDate } = req.body;
      const admin = req.adminUser as AdminAccount;

      const task = await AnalyticsService.createTask(taskType, title, description, {
        priority,
        userId,
        builderId,
        orderId,
        assignedTo,
        createdBy: admin.id,
        dueDate: dueDate ? new Date(dueDate) : undefined,
      });

      await AdminAuthService.logActivity(
        admin.id,
        "create_task",
        "admin_task",
        task.id.toString(),
        { taskType, title },
        req
      );

      res.status(201).json({ task });
    } catch (error) {
      console.error("Create task error:", error);
      res.status(500).json({ error: "Failed to create task" });
    }
  });

  // Generate daily analytics (can be called manually or via cron)
  app.post("/api/admin/analytics/generate", requireSuperAdmin, async (req: Request, res: Response) => {
    try {
      const { date } = req.body;
      const targetDate = date ? new Date(date) : new Date();
      
      const analytics = await AnalyticsService.generateDailyAnalytics(targetDate);
      const admin = req.adminUser as AdminAccount;

      await AdminAuthService.logActivity(
        admin.id,
        "generate_analytics",
        "usage_analytics",
        analytics.id.toString(),
        { date: targetDate.toISOString().split('T')[0] },
        req
      );

      res.json({ analytics });
    } catch (error) {
      console.error("Generate analytics error:", error);
      res.status(500).json({ error: "Failed to generate analytics" });
    }
  });

  // Get site usage activity log
  app.get("/api/admin/site-activity", requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const eventType = req.query.eventType as string;
      const limit = parseInt(req.query.limit as string) || 50;
      
      let activities;
      if (eventType && eventType !== 'all') {
        activities = await db
          .select()
          .from(siteUsageLog)
          .where(eq(siteUsageLog.eventType, eventType))
          .orderBy(desc(siteUsageLog.createdAt))
          .limit(limit);
      } else {
        activities = await AnalyticsService.getRecentActivity(limit);
      }

      res.json({ activities });
    } catch (error) {
      console.error("Site activity error:", error);
      res.status(500).json({ error: "Failed to load site activity" });
    }
  });

  // Builder Management Routes
  
  // Get all builders for admin management
  app.get('/api/admin/builders', requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const allBuilders = await db.select().from(builders).orderBy(builders.businessName);
      res.json({ builders: allBuilders });
    } catch (error) {
      console.error('Error fetching builders for admin:', error);
      res.status(500).json({ error: 'Failed to fetch builders' });
    }
  });

  // Add new unverified builder
  app.post('/api/admin/builders', requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const adminUser = req.adminUser!;
      
      // Create a temporary user ID for this builder
      const tempUserId = `temp_builder_${Date.now()}`;
      
      const builderData = {
        userId: tempUserId,
        businessName: req.body.businessName,
        location: req.body.location,
        zipCode: req.body.zipCode,
        bio: req.body.bio,
        specialties: req.body.specialties || [],
        websiteUrl: req.body.websiteUrl,
        instagramUrl: req.body.instagramUrl,
        tiktokUrl: req.body.tiktokUrl,
        foundedYear: req.body.foundedYear,
        maturity: req.body.maturity || 'Professional',
        verified: false,
        isActive: true,
        status: 'identified',
        adminNotes: `Added by admin ${adminUser.email}. ${req.body.adminNotes || ''}`,
      };

      const [newBuilder] = await db.insert(builders).values(builderData).returning();
      
      // Log admin activity
      await AdminAuthService.logActivity(
        adminUser.id,
        "create_builder",
        "builder",
        newBuilder.id.toString(),
        { builderName: builderData.businessName },
        req
      );

      res.status(201).json({ builder: newBuilder });
    } catch (error) {
      console.error('Error adding builder:', error);
      res.status(500).json({ error: 'Failed to add builder' });
    }
  });

  // Update builder status and properties
  app.put('/api/admin/builders/:builderId', requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const adminUser = req.adminUser!;
      const builderId = parseInt(req.params.builderId);
      const updates = req.body;

      // Add admin tracking information
      if (updates.isDisabled) {
        updates.disabledAt = new Date();
        updates.disabledBy = adminUser.id;
      } else if (updates.isDisabled === false) {
        updates.disabledAt = null;
        updates.disabledBy = null;
        updates.disabledReason = null;
      }

      const [updatedBuilder] = await db.update(builders)
        .set({
          ...updates,
          updatedAt: new Date(),
        })
        .where(eq(builders.id, builderId))
        .returning();
      
      if (!updatedBuilder) {
        return res.status(404).json({ error: 'Builder not found' });
      }

      // Log admin activity
      let action = 'update_builder';
      if (updates.verified !== undefined) {
        action = updates.verified ? 'verify_builder' : 'unverify_builder';
      } else if (updates.isDisabled !== undefined) {
        action = updates.isDisabled ? 'disable_builder' : 'enable_builder';
      } else if (updates.isActive !== undefined) {
        action = updates.isActive ? 'activate_builder' : 'deactivate_builder';
      }

      await AdminAuthService.logActivity(
        adminUser.id,
        action,
        "builder",
        builderId.toString(),
        { updates },
        req
      );

      res.json({ builder: updatedBuilder });
    } catch (error) {
      console.error('Error updating builder:', error);
      res.status(500).json({ error: 'Failed to update builder' });
    }
  });

  // Get builder details for admin
  app.get('/api/admin/builders/:builderId', requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const builderId = parseInt(req.params.builderId);
      const [builder] = await db.select()
        .from(builders)
        .where(eq(builders.id, builderId))
        .limit(1);
      
      if (!builder) {
        return res.status(404).json({ error: 'Builder not found' });
      }

      res.json({ builder });
    } catch (error) {
      console.error('Error fetching builder details:', error);
      res.status(500).json({ error: 'Failed to fetch builder details' });
    }
  });

  // Delete builder (soft delete - set as inactive and disabled)
  app.delete('/api/admin/builders/:builderId', requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const adminUser = req.adminUser!;
      const builderId = parseInt(req.params.builderId);
      
      await db.update(builders)
        .set({
          isActive: false,
          isDisabled: true,
          disabledReason: `Deleted by admin ${adminUser.email}`,
          disabledAt: new Date(),
          disabledBy: adminUser.id,
          updatedAt: new Date(),
        })
        .where(eq(builders.id, builderId));
      
      // Log admin activity
      await AdminAuthService.logActivity(
        adminUser.id,
        "delete_builder",
        "builder",
        builderId.toString(),
        {},
        req
      );

      res.json({ success: true });
    } catch (error) {
      console.error('Error deleting builder:', error);
      res.status(500).json({ error: 'Failed to delete builder' });
    }
  });

  // ── Instagram approval queue ─────────────────────────────────────────────

  // GET all posts by status (default: pending)
  app.get("/api/admin/instagram-queue", requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const { pool } = await import("./db");
      const status = (req.query.status as string) ?? "pending";
      const { rows } = await pool.query(
        `SELECT p.*, b.business_name, b.location, b.instagram_url, b.id AS builder_id
         FROM instagram_feed_posts p
         JOIN builders b ON b.id = p.builder_id
         WHERE p.status = $1
         ORDER BY p.fetched_at DESC
         LIMIT 200`,
        [status]
      );
      res.json(rows);
    } catch (e) {
      res.status(500).json({ error: "Failed to fetch queue" });
    }
  });

  // GET stats (counts per status)
  app.get("/api/admin/instagram-queue/stats", requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const { pool } = await import("./db");
      const { rows } = await pool.query(
        `SELECT status, COUNT(*) AS count FROM instagram_feed_posts GROUP BY status`
      );
      const stats: Record<string, number> = { pending: 0, approved: 0, rejected: 0 };
      rows.forEach((r: any) => { stats[r.status] = parseInt(r.count); });
      res.json(stats);
    } catch (e) {
      res.status(500).json({ error: "Failed to fetch stats" });
    }
  });

  // POST approve
  app.post("/api/admin/instagram-queue/:id/approve", requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const { pool } = await import("./db");
      const adminUser = (req as any).adminUser;
      const { rows } = await pool.query(
        `UPDATE instagram_feed_posts
         SET status = 'approved', reviewed_by = $1, reviewed_at = NOW(), review_notes = $2
         WHERE id = $3 RETURNING *`,
        [adminUser?.email ?? "admin", req.body.notes ?? null, parseInt(req.params.id)]
      );
      if (!rows.length) return res.status(404).json({ error: "Post not found" });
      res.json({ success: true, post: rows[0] });
    } catch (e) {
      res.status(500).json({ error: "Failed to approve post" });
    }
  });

  // POST reject
  app.post("/api/admin/instagram-queue/:id/reject", requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const { pool } = await import("./db");
      const adminUser = (req as any).adminUser;
      const { rows } = await pool.query(
        `UPDATE instagram_feed_posts
         SET status = 'rejected', reviewed_by = $1, reviewed_at = NOW(), review_notes = $2
         WHERE id = $3 RETURNING *`,
        [adminUser?.email ?? "admin", req.body.notes ?? null, parseInt(req.params.id)]
      );
      if (!rows.length) return res.status(404).json({ error: "Post not found" });
      res.json({ success: true, post: rows[0] });
    } catch (e) {
      res.status(500).json({ error: "Failed to reject post" });
    }
  });

  // DELETE a post entirely
  app.delete("/api/admin/instagram-queue/:id", requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const { pool } = await import("./db");
      await pool.query(`DELETE FROM instagram_feed_posts WHERE id = $1`, [parseInt(req.params.id)]);
      res.json({ success: true });
    } catch (e) {
      res.status(500).json({ error: "Failed to delete post" });
    }
  });
}