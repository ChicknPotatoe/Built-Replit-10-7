import { Express, Request, Response } from "express";
import { z } from "zod";
import { pool } from "./db";
import {
  AdminAuthService,
  requireAdminAuth,
  requireSuperAdmin,
} from "./adminAuth";
import { AnalyticsService } from "./analyticsService";
import Anthropic from "@anthropic-ai/sdk";

// Validation schemas
const adminLoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const createAdminSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  name: z.string().min(1),
  role: z.enum(["admin", "super_admin"]).optional().default("admin"),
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
        return res.status(401).json({ error: "Invalid credentials" });
      }
      const sessionId = await AdminAuthService.createSession(admin.id);
      res.cookie("adminSession", sessionId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 24 * 60 * 60 * 1000,
      });
      await AdminAuthService.logActivity(admin.id, "login", "admin_account", admin.id.toString(), null, req);
      res.json({ success: true, admin: { id: admin.id, email: admin.email, name: admin.name, role: admin.role } });
    } catch (error) {
      console.error("Admin login error:", error);
      res.status(400).json({ error: "Invalid request" });
    }
  });

  // Admin logout
  app.post("/api/admin/logout", requireAdminAuth, async (req: Request, res: Response) => {
    try {
      await AdminAuthService.destroySession(req.adminSession!);
      res.clearCookie("adminSession");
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

  // ── Admin accounts ───────────────────────────────────────────────────────

  // Create new admin (super admin only)
  app.post("/api/admin/accounts", requireAdminAuth, requireSuperAdmin, async (req: Request, res: Response) => {
    try {
      const data = createAdminSchema.parse(req.body);
      const { rows: existing } = await pool.query(
        `SELECT id FROM admin_accounts WHERE email = $1 LIMIT 1`,
        [data.email]
      );
      if (existing.length > 0) {
        return res.status(409).json({ error: "Email already exists" });
      }
      const passwordHash = await AdminAuthService.hashPassword(data.password);
      const { rows } = await pool.query(
        `INSERT INTO admin_accounts (email, password_hash, name, role, created_by)
         VALUES ($1, $2, $3, $4, $5) RETURNING *`,
        [data.email, passwordHash, data.name, data.role, req.adminUser!.id]
      );
      const newAdmin = rows[0];
      await AdminAuthService.logActivity(
        req.adminUser!.id, "create_admin", "admin_account", newAdmin.id.toString(),
        { email: data.email, name: data.name, role: data.role }, req
      );
      res.status(201).json({
        id: newAdmin.id, email: newAdmin.email, name: newAdmin.name,
        role: newAdmin.role, isActive: newAdmin.is_active, createdAt: newAdmin.created_at,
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
      const { rows } = await pool.query(
        `SELECT id, email, name, role, is_active, last_login_at, created_at
         FROM admin_accounts ORDER BY created_at DESC`
      );
      res.json(rows);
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
      const { rows: target } = await pool.query(
        `SELECT id, email, name FROM admin_accounts WHERE id = $1 LIMIT 1`,
        [adminId]
      );
      if (!target.length) {
        return res.status(404).json({ error: "Admin account not found" });
      }
      await pool.query(`DELETE FROM admin_sessions WHERE admin_id = $1`, [adminId]);
      await pool.query(`DELETE FROM admin_accounts WHERE id = $1`, [adminId]);
      await AdminAuthService.logActivity(
        req.adminUser!.id, "delete_admin", "admin_account", adminId.toString(),
        { email: target[0].email, name: target[0].name }, req
      );
      res.json({ success: true });
    } catch (error) {
      console.error("Delete admin error:", error);
      res.status(500).json({ error: "Failed to delete admin account" });
    }
  });

  // ── Feature flags ────────────────────────────────────────────────────────

  app.get("/api/admin/feature-flags", requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const { rows } = await pool.query(`SELECT * FROM feature_flags ORDER BY name`);
      res.json(rows);
    } catch (error) {
      console.error("Get feature flags error:", error);
      res.status(500).json({ error: "Failed to fetch feature flags" });
    }
  });

  app.patch("/api/admin/feature-flags/:id", requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const flagId = parseInt(req.params.id);
      const data = updateFeatureFlagSchema.parse(req.body);
      const { rows: existing } = await pool.query(
        `SELECT * FROM feature_flags WHERE id = $1 LIMIT 1`,
        [flagId]
      );
      if (!existing.length) {
        return res.status(404).json({ error: "Feature flag not found" });
      }
      const { rows } = await pool.query(
        `UPDATE feature_flags SET enabled = $1, config_data = $2, updated_by = $3, updated_at = NOW()
         WHERE id = $4 RETURNING *`,
        [data.enabled, data.configData ? JSON.stringify(data.configData) : null, req.adminUser!.id, flagId]
      );
      await AdminAuthService.logActivity(
        req.adminUser!.id, "update_feature_flag", "feature_flag", flagId.toString(),
        { key: existing[0].key, enabled: data.enabled, previousEnabled: existing[0].enabled }, req
      );
      res.json(rows[0]);
    } catch (error) {
      console.error("Update feature flag error:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Validation failed", details: error.errors });
      } else {
        res.status(500).json({ error: "Failed to update feature flag" });
      }
    }
  });

  // Public feature flag lookup
  app.get("/api/feature-flags/:key", async (req: Request, res: Response) => {
    try {
      const { rows } = await pool.query(
        `SELECT key, enabled, config_data FROM feature_flags WHERE key = $1 LIMIT 1`,
        [req.params.key]
      );
      if (!rows.length) {
        return res.status(404).json({ error: "Feature flag not found" });
      }
      res.json(rows[0]);
    } catch (error) {
      console.error("Get feature flag error:", error);
      res.status(500).json({ error: "Failed to fetch feature flag" });
    }
  });

  // ── Activity log ─────────────────────────────────────────────────────────

  app.get("/api/admin/activity", requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = (page - 1) * limit;
      const { rows } = await pool.query(
        `SELECT l.id, l.action, l.target_type, l.target_id, l.details, l.ip_address, l.created_at,
                a.name AS admin_name, a.email AS admin_email
         FROM admin_activity_log l
         JOIN admin_accounts a ON a.id = l.admin_id
         ORDER BY l.created_at DESC LIMIT $1 OFFSET $2`,
        [limit, offset]
      );
      res.json(rows);
    } catch (error) {
      console.error("Get activity log error:", error);
      res.status(500).json({ error: "Failed to fetch activity log" });
    }
  });

  // ── Dashboard ────────────────────────────────────────────────────────────

  app.get("/api/admin/dashboard", requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const metrics = await AnalyticsService.getDashboardMetrics(30);
      const recentActivity = await AnalyticsService.getRecentActivity(25);
      const pendingTasks = await AnalyticsService.getPendingTasks(15);

      const [adminsRes, flagsRes, activityRes] = await Promise.all([
        pool.query(`SELECT COUNT(*) AS count FROM admin_accounts`),
        pool.query(`SELECT COUNT(*) AS count FROM feature_flags`),
        pool.query(
          `SELECT l.*, a.name AS admin_name FROM admin_activity_log l
           JOIN admin_accounts a ON a.id = l.admin_id
           ORDER BY l.created_at DESC LIMIT 10`
        ),
      ]);

      const recentAdminActivity = activityRes.rows.map((r: any) => ({
        id: r.id,
        action: r.action,
        targetType: r.target_type,
        targetId: r.target_id,
        details: r.details,
        ipAddress: r.ip_address,
        createdAt: r.created_at,
        adminName: r.admin_name,
      }));
      res.json({
        stats: {
          userRegistrations: metrics.userRegistrations,
          builderRegistrations: metrics.builderRegistrations,
          activeUsers: metrics.activeUsers,
          ordersCreated: metrics.ordersCreated,
          ordersCompleted: metrics.ordersCompleted,
          totalAdmins: parseInt(adminsRes.rows[0]?.count ?? "0"),
          totalFlags: parseInt(flagsRes.rows[0]?.count ?? "0"),
          pendingTasks: metrics.pendingTasks,
          marketplaceListings: metrics.marketplaceListings,
          marketplaceSales: metrics.marketplaceSales,
        },
        recentActivity,
        pendingTasks,
        recentAdminActivity,
      });
    } catch (error) {
      console.error("Dashboard error:", error);
      res.status(500).json({ error: "Failed to load dashboard data" });
    }
  });

  // Analytics
  app.get("/api/admin/analytics", requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const days = parseInt(req.query.days as string) || 30;
      const metrics = await AnalyticsService.getDashboardMetrics(days);
      res.json({ period: `${days} days`, metrics });
    } catch (error) {
      console.error("Analytics error:", error);
      res.status(500).json({ error: "Failed to load analytics" });
    }
  });

  // ── Tasks ────────────────────────────────────────────────────────────────

  app.get("/api/admin/tasks", requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const status = (req.query.status as string) || "pending";
      const limit = parseInt(req.query.limit as string) || 50;
      let rows;
      if (status === "all") {
        ({ rows } = await pool.query(
          `SELECT * FROM admin_tasks ORDER BY created_at DESC LIMIT $1`, [limit]
        ));
      } else {
        ({ rows } = await pool.query(
          `SELECT * FROM admin_tasks WHERE status = $1 ORDER BY created_at DESC LIMIT $2`,
          [status, limit]
        ));
      }
      const tasks = rows.map((r: any) => ({
        id: r.id,
        taskType: r.task_type,
        title: r.title,
        description: r.description,
        priority: r.priority,
        status: r.status,
        createdAt: r.created_at,
        dueDate: r.due_date,
        assignedTo: r.assigned_to,
        userId: r.user_id,
        builderId: r.builder_id,
        orderId: r.order_id,
      }));
      res.json({ tasks });
    } catch (error) {
      console.error("Tasks error:", error);
      res.status(500).json({ error: "Failed to load tasks" });
    }
  });

  app.post("/api/admin/tasks/:id/complete", requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const taskId = parseInt(req.params.id);
      const { notes } = req.body;
      await AnalyticsService.completeTask(taskId, req.adminUser!.id, notes);
      await AdminAuthService.logActivity(
        req.adminUser!.id, "complete_task", "admin_task", taskId.toString(), { taskId, notes }, req
      );
      res.json({ success: true });
    } catch (error) {
      console.error("Complete task error:", error);
      res.status(500).json({ error: "Failed to complete task" });
    }
  });

  app.post("/api/admin/tasks", requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const { taskType, title, description, priority, userId, builderId, orderId, assignedTo, dueDate } = req.body;
      const task = await AnalyticsService.createTask(taskType, title, description, {
        priority, userId, builderId, orderId, assignedTo,
        createdBy: req.adminUser!.id,
        dueDate: dueDate ? new Date(dueDate) : undefined,
      });
      await AdminAuthService.logActivity(
        req.adminUser!.id, "create_task", "admin_task", task.id.toString(), { taskType, title }, req
      );
      res.status(201).json({ task });
    } catch (error) {
      console.error("Create task error:", error);
      res.status(500).json({ error: "Failed to create task" });
    }
  });

  app.post("/api/admin/analytics/generate", requireAdminAuth, requireSuperAdmin, async (req: Request, res: Response) => {
    try {
      const { date } = req.body;
      const targetDate = date ? new Date(date) : new Date();
      const analytics = await AnalyticsService.generateDailyAnalytics(targetDate);
      await AdminAuthService.logActivity(
        req.adminUser!.id, "generate_analytics", "usage_analytics", analytics.id?.toString() ?? "0",
        { date: targetDate.toISOString().split("T")[0] }, req
      );
      res.json({ analytics });
    } catch (error) {
      console.error("Generate analytics error:", error);
      res.status(500).json({ error: "Failed to generate analytics" });
    }
  });

  // ── Site activity ────────────────────────────────────────────────────────

  app.get("/api/admin/site-activity", requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const eventType = req.query.eventType as string;
      const limit = parseInt(req.query.limit as string) || 50;
      let rows;
      if (eventType && eventType !== "all") {
        ({ rows } = await pool.query(
          `SELECT * FROM site_usage_log WHERE event_type = $1 ORDER BY created_at DESC LIMIT $2`,
          [eventType, limit]
        ));
      } else {
        rows = await AnalyticsService.getRecentActivity(limit);
      }
      res.json({ activities: rows });
    } catch (error) {
      console.error("Site activity error:", error);
      res.status(500).json({ error: "Failed to load site activity" });
    }
  });

  // ── Builder management ───────────────────────────────────────────────────

  app.get("/api/admin/builders", requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const { rows } = await pool.query(
        `SELECT * FROM builders ORDER BY business_name`
      );
      const builders = rows.map((r: any) => ({
        id: r.id,
        businessName: r.business_name,
        aliasName: r.alias_name,
        listed: r.listed,
        location: r.location,
        zipCode: r.zip_code,
        region: r.region,
        bio: r.bio,
        specialties: Array.isArray(r.specialties)
          ? r.specialties
          : (typeof r.specialties === 'string' ? JSON.parse(r.specialties || '[]') : []),
        websiteUrl: r.website_url,
        instagramUrl: r.instagram_url,
        facebookUrl: r.facebook_url,
        pinterestUrl: r.pinterest_url,
        tiktokUrl: r.tiktok_url,
        etsyUrl: r.etsy_url,
        furnitureCategories: Array.isArray(r.furniture_categories) ? r.furniture_categories : (typeof r.furniture_categories === 'string' ? JSON.parse(r.furniture_categories || '[]') : []),
        builderCapabilities: Array.isArray(r.builder_capabilities) ? r.builder_capabilities : (typeof r.builder_capabilities === 'string' ? JSON.parse(r.builder_capabilities || '[]') : []),
        foundedYear: r.founded_year,
        maturity: r.maturity,
        status: r.status,
        verified: r.verified,
        isActive: r.is_active,
        isDisabled: r.is_disabled,
        disabledReason: r.disabled_reason,
        adminNotes: r.admin_notes,
        businessAddress: r.business_address,
        createdAt: r.created_at,
        updatedAt: r.updated_at,
        adminContactedAt: r.admin_contacted_at,
        optedIn: r.opted_in,
        optedInAt: r.opted_in_at,
        builderMessagedAt: r.builder_messaged_at,
        lastReviewDate: r.last_review_date,
        lastReviewComments: r.last_review_comments,
        lastAgentReview: r.last_agent_review,
        agentNotes: r.agent_notes,
        yearsExperience: r.years_experience,
        totalPiecesMade: r.total_pieces_made,
        estimatedLeadTimeWeeks: r.estimated_lead_time_weeks,
        sourceStatus: r.source_status,
      }));
      res.json({ builders });
    } catch (error) {
      console.error("Error fetching builders for admin:", error);
      res.status(500).json({ error: "Failed to fetch builders" });
    }
  });

  app.post("/api/admin/builders", requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const tempUserId = `temp_builder_${Date.now()}`;
      const b = req.body;
      const { rows } = await pool.query(
        `INSERT INTO builders (user_id, business_name, location, zip_code, bio, specialties,
           website_url, instagram_url, tiktok_url, founded_year, maturity, verified, is_active,
           status, admin_notes)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,false,true,$12,$13)
         RETURNING *`,
        [
          tempUserId, b.businessName, b.location, b.zipCode, b.bio,
          b.specialties ? JSON.stringify(b.specialties) : "[]",
          b.websiteUrl ?? null, b.instagramUrl ?? null, b.tiktokUrl ?? null,
          b.foundedYear ?? null, b.maturity ?? "Professional",
          b.status ?? "identified",
          `Added by admin ${req.adminUser!.email}. ${b.adminNotes ?? ""}`,
        ]
      );
      const newBuilder = rows[0];
      await AdminAuthService.logActivity(
        req.adminUser!.id, "create_builder", "builder", newBuilder.id.toString(),
        { builderName: b.businessName }, req
      );
      res.status(201).json({ builder: newBuilder });
    } catch (error) {
      console.error("Error adding builder:", error);
      res.status(500).json({ error: "Failed to add builder" });
    }
  });

  app.put("/api/admin/builders/:builderId", requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const builderId = parseInt(req.params.builderId);
      const updates = { ...req.body };

      // Build dynamic SET clause
      const setClauses: string[] = [];
      const values: any[] = [];
      let paramIdx = 1;

      const fieldMap: Record<string, string> = {
        businessName: "business_name", aliasName: "alias_name", listed: "listed",
        location: "location", region: "region", bio: "bio",
        verified: "verified", isActive: "is_active", isDisabled: "is_disabled",
        disabledReason: "disabled_reason", disabledAt: "disabled_at",
        disabledBy: "disabled_by", status: "status", adminNotes: "admin_notes",
        maturity: "maturity", zipCode: "zip_code",
        adminContactedAt: "admin_contacted_at",
        optedIn: "opted_in", optedInAt: "opted_in_at",
        builderMessagedAt: "builder_messaged_at",
        lastReviewDate: "last_review_date",
        lastReviewComments: "last_review_comments",
        lastAgentReview: "last_agent_review",
        agentNotes: "agent_notes",
        estimatedLeadTimeWeeks: "estimated_lead_time_weeks",
        yearsExperience: "years_experience",
        totalPiecesMade: "total_pieces_made",
        // URL / social fields
        instagramUrl: "instagram_url",
        websiteUrl: "website_url",
        facebookUrl: "facebook_url",
        pinterestUrl: "pinterest_url",
        tiktokUrl: "tiktok_url",
        etsyUrl: "etsy_url",
        // Other profile fields
        foundedYear: "founded_year",
        businessAddress: "business_address",
        sourceStatus: "source_status",
      };

      if (updates.isDisabled === true) {
        updates.disabledAt = new Date().toISOString();
        updates.disabledBy = req.adminUser!.id;
      } else if (updates.isDisabled === false) {
        updates.disabledAt = null;
        updates.disabledBy = null;
        updates.disabledReason = null;
      }

      for (const [jsKey, dbCol] of Object.entries(fieldMap)) {
        if (jsKey in updates) {
          setClauses.push(`${dbCol} = $${paramIdx++}`);
          // Coerce empty strings to null so cleared fields actually clear in DB
          const v = updates[jsKey];
          values.push(v === "" ? null : v);
        }
      }

      // Array columns — handle text[] serialization separately
      for (const [jsKey, dbCol] of [
        ["specialties", "specialties"],
        ["furnitureCategories", "furniture_categories"],
        ["builderCapabilities", "builder_capabilities"],
      ] as [string, string][]) {
        if (jsKey in updates) {
          const raw = updates[jsKey];
          const arr = Array.isArray(raw)
            ? raw
            : typeof raw === "string"
              ? raw.split(",").map((s: string) => s.trim()).filter(Boolean)
              : [];
          setClauses.push(`${dbCol} = $${paramIdx++}`);
          values.push(JSON.stringify(arr));
        }
      }
      setClauses.push(`updated_at = NOW()`);
      values.push(builderId);

      if (setClauses.length === 1) {
        return res.status(400).json({ error: "No valid fields to update" });
      }

      const { rows } = await pool.query(
        `UPDATE builders SET ${setClauses.join(", ")} WHERE id = $${paramIdx} RETURNING *`,
        values
      );
      if (!rows.length) {
        return res.status(404).json({ error: "Builder not found" });
      }

      let action = "update_builder";
      if ("verified" in updates) action = updates.verified ? "verify_builder" : "unverify_builder";
      else if ("isDisabled" in updates) action = updates.isDisabled ? "disable_builder" : "enable_builder";
      else if ("isActive" in updates) action = updates.isActive ? "activate_builder" : "deactivate_builder";

      await AdminAuthService.logActivity(
        req.adminUser!.id, action, "builder", builderId.toString(), { updates }, req
      );
      res.json({ builder: rows[0] });
    } catch (error) {
      console.error("Error updating builder:", error);
      res.status(500).json({ error: "Failed to update builder" });
    }
  });

  app.get("/api/admin/builders/:builderId", requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const builderId = parseInt(req.params.builderId);

      const { rows: bRows } = await pool.query(
        `SELECT * FROM builders WHERE id = $1 LIMIT 1`, [builderId]
      );
      if (!bRows.length) return res.status(404).json({ error: "Builder not found" });
      const r = bRows[0];
      const builder = {
        id: r.id,
        businessName: r.business_name,
        aliasName: r.alias_name,
        listed: r.listed,
        location: r.location,
        zipCode: r.zip_code,
        region: r.region,
        bio: r.bio,
        specialties: Array.isArray(r.specialties) ? r.specialties : (typeof r.specialties === 'string' ? JSON.parse(r.specialties || '[]') : []),
        websiteUrl: r.website_url,
        instagramUrl: r.instagram_url,
        facebookUrl: r.facebook_url,
        pinterestUrl: r.pinterest_url,
        tiktokUrl: r.tiktok_url,
        etsyUrl: r.etsy_url,
        furnitureCategories: Array.isArray(r.furniture_categories) ? r.furniture_categories : (typeof r.furniture_categories === 'string' ? JSON.parse(r.furniture_categories || '[]') : []),
        builderCapabilities: Array.isArray(r.builder_capabilities) ? r.builder_capabilities : (typeof r.builder_capabilities === 'string' ? JSON.parse(r.builder_capabilities || '[]') : []),
        foundedYear: r.founded_year,
        maturity: r.maturity,
        status: r.status,
        verified: r.verified,
        isActive: r.is_active,
        isDisabled: r.is_disabled,
        disabledReason: r.disabled_reason,
        adminNotes: r.admin_notes,
        businessAddress: r.business_address,
        createdAt: r.created_at,
        updatedAt: r.updated_at,
        adminContactedAt: r.admin_contacted_at,
        optedIn: r.opted_in,
        optedInAt: r.opted_in_at,
        builderMessagedAt: r.builder_messaged_at,
        sourceStatus: r.source_status,
      };

      // Orders associated with this builder
      const { rows: orderRows } = await pool.query(
        `SELECT o.id, o.title, o.status, o.budget, o.quoted_price, o.final_price,
                o.created_at, o.handshake_at, o.actual_completion,
                u.email AS buyer_email, u.first_name AS buyer_first, u.last_name AS buyer_last
         FROM orders o
         LEFT JOIN users u ON u.id::text = o.buyer_id::text
         WHERE o.builder_id = $1
         ORDER BY o.created_at DESC`, [builderId]
      );
      const orders = orderRows.map((o: any) => ({
        id: o.id,
        title: o.title,
        status: o.status,
        budget: o.budget,
        quotedPrice: o.quoted_price,
        finalPrice: o.final_price,
        createdAt: o.created_at,
        handshakeAt: o.handshake_at,
        actualCompletion: o.actual_completion,
        buyerEmail: o.buyer_email,
        buyerName: [o.buyer_first, o.buyer_last].filter(Boolean).join(' ') || o.buyer_email || 'Unknown',
      }));

      // Quotes submitted by this builder
      const { rows: quoteRows } = await pool.query(
        `SELECT q.id, q.order_id, q.amount, q.status, q.created_at, o.title AS order_title
         FROM quotes q
         JOIN orders o ON o.id = q.order_id
         WHERE q.builder_id = $1
         ORDER BY q.created_at DESC LIMIT 50`, [builderId]
      );
      const quotes = quoteRows.map((q: any) => ({
        id: q.id,
        orderId: q.order_id,
        orderTitle: q.order_title,
        amount: q.amount,
        status: q.status,
        createdAt: q.created_at,
      }));

      // Stats
      const totalOrders = orders.length;
      const completedOrders = orders.filter((o: any) => o.status === 'completed').length;
      const totalRevenue = orders.reduce((sum: number, o: any) => {
        const val = parseFloat(o.finalPrice ?? o.quotedPrice ?? '0');
        return sum + (isNaN(val) ? 0 : val);
      }, 0);
      const activeOrders = orders.filter((o: any) =>
        ['in_progress', 'deposit_pending', 'quoted', 'ready_to_ship'].includes(o.status)
      ).length;

      // Change log for this builder
      const { rows: logRows } = await pool.query(
        `SELECT id, changed_at, changed_by_type, changed_by_id, field_name, old_value, new_value
         FROM builder_change_log WHERE builder_id = $1 ORDER BY changed_at DESC LIMIT 100`,
        [builderId]
      );
      const changeLog = logRows.map((l: any) => ({
        id: l.id,
        changedAt: l.changed_at,
        changedByType: l.changed_by_type,
        changedById: l.changed_by_id,
        fieldName: l.field_name,
        oldValue: l.old_value,
        newValue: l.new_value,
      }));

      // Pending changes for this builder
      const { rows: pendingRows } = await pool.query(
        `SELECT * FROM builder_pending_changes WHERE builder_id = $1 ORDER BY submitted_at DESC`,
        [builderId]
      );
      const pendingChanges = pendingRows.map((p: any) => ({
        id: p.id,
        fieldName: p.field_name,
        currentValue: p.current_value,
        proposedValue: p.proposed_value,
        submittedAt: p.submitted_at,
        reviewedAt: p.reviewed_at,
        reviewedBy: p.reviewed_by,
        status: p.status,
        reviewNotes: p.review_notes,
      }));

      res.json({ builder, orders, quotes, stats: { totalOrders, completedOrders, activeOrders, totalRevenue }, changeLog, pendingChanges });
    } catch (error) {
      console.error("Error fetching builder details:", error);
      res.status(500).json({ error: "Failed to fetch builder details" });
    }
  });

  app.delete("/api/admin/builders/:builderId", requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const builderId = parseInt(req.params.builderId);
      await pool.query(
        `UPDATE builders SET is_active = false, is_disabled = true,
           disabled_reason = $1, disabled_at = NOW(), disabled_by = $2, updated_at = NOW()
         WHERE id = $3`,
        [`Deleted by admin ${req.adminUser!.email}`, req.adminUser!.id, builderId]
      );
      await AdminAuthService.logActivity(
        req.adminUser!.id, "delete_builder", "builder", builderId.toString(), {}, req
      );
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting builder:", error);
      res.status(500).json({ error: "Failed to delete builder" });
    }
  });

  // ── Builder contact / opt-in tracking ────────────────────────────────────

  app.post("/api/admin/builders/:builderId/mark-contacted", requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const builderId = parseInt(req.params.builderId);
      const { rows } = await pool.query(
        `UPDATE builders SET admin_contacted_at = NOW(), updated_at = NOW()
         WHERE id = $1 RETURNING admin_contacted_at`,
        [builderId]
      );
      if (!rows.length) return res.status(404).json({ error: "Builder not found" });
      await pool.query(
        `INSERT INTO builder_change_log (builder_id, changed_by_type, changed_by_id, field_name, old_value, new_value)
         VALUES ($1, 'admin', $2, 'admin_contacted_at', NULL, $3)`,
        [builderId, req.adminUser!.email, rows[0].admin_contacted_at]
      );
      res.json({ success: true, adminContactedAt: rows[0].admin_contacted_at });
    } catch (error) {
      res.status(500).json({ error: "Failed to mark contacted" });
    }
  });

  app.post("/api/admin/builders/:builderId/mark-opted-in", requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const builderId = parseInt(req.params.builderId);
      const { optedIn } = req.body;
      const now = optedIn ? 'NOW()' : 'NULL';
      const { rows } = await pool.query(
        `UPDATE builders SET opted_in = $1, opted_in_at = ${now}, updated_at = NOW()
         WHERE id = $2 RETURNING opted_in, opted_in_at`,
        [!!optedIn, builderId]
      );
      if (!rows.length) return res.status(404).json({ error: "Builder not found" });
      await pool.query(
        `INSERT INTO builder_change_log (builder_id, changed_by_type, changed_by_id, field_name, old_value, new_value)
         VALUES ($1, 'admin', $2, 'opted_in', NULL, $3)`,
        [builderId, req.adminUser!.email, String(!!optedIn)]
      );
      res.json({ success: true, optedIn: rows[0].opted_in, optedInAt: rows[0].opted_in_at });
    } catch (error) {
      res.status(500).json({ error: "Failed to update opt-in" });
    }
  });

  // ── Pending builder changes ───────────────────────────────────────────────

  app.get("/api/admin/builder-pending-changes", requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const { rows } = await pool.query(
        `SELECT pc.*, b.business_name, b.location
         FROM builder_pending_changes pc
         JOIN builders b ON b.id = pc.builder_id
         WHERE pc.status = 'pending'
         ORDER BY pc.submitted_at ASC`
      );
      const changes = rows.map((p: any) => ({
        id: p.id,
        builderId: p.builder_id,
        businessName: p.business_name,
        location: p.location,
        fieldName: p.field_name,
        currentValue: p.current_value,
        proposedValue: p.proposed_value,
        submittedAt: p.submitted_at,
        status: p.status,
      }));
      res.json({ changes });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch pending changes" });
    }
  });

  app.post("/api/admin/builder-pending-changes/:id/approve", requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const changeId = parseInt(req.params.id);
      const { rows } = await pool.query(
        `UPDATE builder_pending_changes SET status = 'approved', reviewed_at = NOW(), reviewed_by = $1, review_notes = $2
         WHERE id = $3 AND status = 'pending' RETURNING *`,
        [req.adminUser!.email, req.body.notes ?? null, changeId]
      );
      if (!rows.length) return res.status(404).json({ error: "Change not found or already reviewed" });
      const change = rows[0];
      // Apply the change to the builder
      const fieldMap: Record<string, string> = {
        bio: "bio", businessName: "business_name", websiteUrl: "website_url",
        instagramUrl: "instagram_url", tiktokUrl: "tiktok_url", facebookUrl: "facebook_url",
        pinterestUrl: "pinterest_url", location: "location",
      };
      const dbCol = fieldMap[change.field_name];
      if (dbCol) {
        await pool.query(
          `UPDATE builders SET ${dbCol} = $1, updated_at = NOW() WHERE id = $2`,
          [change.proposed_value, change.builder_id]
        );
        await pool.query(
          `INSERT INTO builder_change_log (builder_id, changed_by_type, changed_by_id, field_name, old_value, new_value)
           VALUES ($1, 'admin', $2, $3, $4, $5)`,
          [change.builder_id, req.adminUser!.email, change.field_name, change.current_value, change.proposed_value]
        );
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to approve change" });
    }
  });

  app.post("/api/admin/builder-pending-changes/:id/reject", requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const changeId = parseInt(req.params.id);
      const { rows } = await pool.query(
        `UPDATE builder_pending_changes SET status = 'rejected', reviewed_at = NOW(), reviewed_by = $1, review_notes = $2
         WHERE id = $3 AND status = 'pending' RETURNING *`,
        [req.adminUser!.email, req.body.notes ?? null, changeId]
      );
      if (!rows.length) return res.status(404).json({ error: "Change not found or already reviewed" });
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to reject change" });
    }
  });

  // ── Instagram approval queue ─────────────────────────────────────────────

  app.get("/api/admin/instagram-queue", requireAdminAuth, async (req: Request, res: Response) => {
    try {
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

  app.get("/api/admin/instagram-queue/stats", requireAdminAuth, async (req: Request, res: Response) => {
    try {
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

  app.post("/api/admin/instagram-queue/:id/approve", requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const { rows } = await pool.query(
        `UPDATE instagram_feed_posts
         SET status = 'approved', reviewed_by = $1, reviewed_at = NOW(), review_notes = $2
         WHERE id = $3 RETURNING *`,
        [req.adminUser?.email ?? "admin", req.body.notes ?? null, parseInt(req.params.id)]
      );
      if (!rows.length) return res.status(404).json({ error: "Post not found" });
      res.json({ success: true, post: rows[0] });
    } catch (e) {
      res.status(500).json({ error: "Failed to approve post" });
    }
  });

  app.post("/api/admin/instagram-queue/:id/reject", requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const { rows } = await pool.query(
        `UPDATE instagram_feed_posts
         SET status = 'rejected', reviewed_by = $1, reviewed_at = NOW(), review_notes = $2
         WHERE id = $3 RETURNING *`,
        [req.adminUser?.email ?? "admin", req.body.notes ?? null, parseInt(req.params.id)]
      );
      if (!rows.length) return res.status(404).json({ error: "Post not found" });
      res.json({ success: true, post: rows[0] });
    } catch (e) {
      res.status(500).json({ error: "Failed to reject post" });
    }
  });

  app.delete("/api/admin/instagram-queue/:id", requireAdminAuth, async (req: Request, res: Response) => {
    try {
      await pool.query(`DELETE FROM instagram_feed_posts WHERE id = $1`, [parseInt(req.params.id)]);
      res.json({ success: true });
    } catch (e) {
      res.status(500).json({ error: "Failed to delete post" });
    }
  });

  // ── Orders management ────────────────────────────────────────────────────

  app.get("/api/admin/orders", requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = (page - 1) * limit;
      const { rows } = await pool.query(
        `SELECT o.*, u.email AS buyer_email, b.business_name AS builder_name
         FROM orders o
         LEFT JOIN users u ON u.id = o.buyer_id
         LEFT JOIN builders b ON b.id = o.builder_id
         ORDER BY o.created_at DESC LIMIT $1 OFFSET $2`,
        [limit, offset]
      );
      const { rows: countRows } = await pool.query(`SELECT COUNT(*) AS count FROM orders`);
      res.json({ orders: rows, total: parseInt(countRows[0]?.count ?? "0") });
    } catch (error) {
      console.error("Error fetching orders for admin:", error);
      res.status(500).json({ error: "Failed to fetch orders" });
    }
  });

  // ── Users management ─────────────────────────────────────────────────────

  app.get("/api/admin/users", requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = (page - 1) * limit;
      const { rows } = await pool.query(
        `SELECT id, email, first_name, last_name, user_type, created_at
         FROM users ORDER BY created_at DESC LIMIT $1 OFFSET $2`,
        [limit, offset]
      );
      const { rows: countRows } = await pool.query(`SELECT COUNT(*) AS count FROM users`);
      res.json({ users: rows, total: parseInt(countRows[0]?.count ?? "0") });
    } catch (error) {
      console.error("Error fetching users for admin:", error);
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });

  // ── Bulk Update (CSV Import) ───────────────────────────────────────────────
  app.post("/api/admin/builders/bulk-update", requireAdminAuth, async (req: Request, res: Response) => {
    const { updates } = req.body as { updates: Record<string, string>[] };
    if (!Array.isArray(updates) || updates.length === 0) {
      return res.status(400).json({ error: "No updates provided" });
    }

    const fieldMap: Record<string, string> = {
      businessName: "business_name", aliasName: "alias_name",
      location: "location", region: "region", bio: "bio",
      status: "status", maturity: "maturity", zipCode: "zip_code",
      verified: "verified", isActive: "is_active", isListed: "listed",
      optedIn: "opted_in", contacted: "contacted",
      adminNotes: "admin_notes",
      lastReviewDate: "last_review_date",
      lastReviewComments: "last_review_comments",
      lastAgentReview: "last_agent_review",
      agentNotes: "agent_notes",
      websiteUrl: "website_url", instagramUrl: "instagram_url",
      facebookUrl: "facebook_url", pinterestUrl: "pinterest_url",
      tiktokUrl: "tiktok_url", etsyUrl: "etsy_url",
      foundedYear: "founded_year", businessAddress: "business_address",
      yearsExperience: "years_experience",
      totalPiecesMade: "total_pieces_made",
    };
    const boolFields = new Set(["verified", "isActive", "isListed", "optedIn", "contacted"]);

    let updated = 0, failed = 0;
    const errors: string[] = [];

    for (const row of updates) {
      const id = parseInt(row.id);
      if (isNaN(id)) { failed++; errors.push(`Invalid id: ${row.id}`); continue; }

      const setClauses: string[] = [];
      const values: any[] = [];
      let idx = 1;

      for (const [jsKey, dbCol] of Object.entries(fieldMap)) {
        const val = row[jsKey];
        if (val === undefined || val === '') continue; // skip empty — don't overwrite
        const coerced = boolFields.has(jsKey)
          ? (val === 'true' || val === '1' || val === 'yes')
          : val;
        setClauses.push(`${dbCol} = $${idx++}`);
        values.push(coerced);
      }

      // specialties — text[] column; accept JSON array string (from export) or semicolon-separated plain text
      // Pass as a JS array so the pg driver formats it as a native PostgreSQL array, not JSON
      if (row.specialties !== undefined && row.specialties !== '') {
        const raw = row.specialties.trim();
        let parsed: string[];
        if (raw.startsWith('[')) {
          try { parsed = JSON.parse(raw); } catch { parsed = [raw]; }
        } else {
          parsed = raw.split(';').map((s: string) => s.trim()).filter(Boolean);
        }
        setClauses.push(`specialties = $${idx++}`);
        values.push(parsed); // native JS array → pg driver converts to text[] automatically
      }

      if (setClauses.length === 0) continue; // nothing to update for this row

      setClauses.push(`updated_at = NOW()`);
      values.push(id);

      try {
        const result = await pool.query(
          `UPDATE builders SET ${setClauses.join(', ')} WHERE id = $${idx} RETURNING id`,
          values
        );
        if (result.rows.length === 0) { failed++; errors.push(`Builder ${id} not found`); }
        else { updated++; }
      } catch (e: any) {
        failed++;
        errors.push(`Builder ${id}: ${e.message}`);
      }
    }

    res.json({ updated, failed, errors });
  });

  // ── AI Agent Builder Review ────────────────────────────────────────────────
  app.post("/api/admin/builders/:id/agent-review", requireAdminAuth, async (req: Request, res: Response) => {
    const builderId = parseInt(req.params.id);
    if (isNaN(builderId)) return res.status(400).json({ error: "Invalid builder ID" });

    try {
      const { rows } = await pool.query(`SELECT * FROM builders WHERE id = $1`, [builderId]);
      if (!rows[0]) return res.status(404).json({ error: "Builder not found" });
      const b = rows[0];

      if (!process.env.ANTHROPIC_API_KEY) return res.status(503).json({ error: "Anthropic not configured" });
      const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

      // ── Tool: validate_url ──
      async function validateUrl(url: string): Promise<{ live: boolean; httpStatus: number; finalUrl: string; error?: string }> {
        try {
          const ctrl = new AbortController();
          const t = setTimeout(() => ctrl.abort(), 8000);
          const r = await fetch(url, {
            method: 'HEAD', redirect: 'follow', signal: ctrl.signal,
            headers: { 'User-Agent': 'Mozilla/5.0 (compatible; BuiltInByForResearch/1.0)' },
          });
          clearTimeout(t);
          return { live: r.status < 400, httpStatus: r.status, finalUrl: r.url };
        } catch (e: any) {
          return { live: false, httpStatus: 0, finalUrl: url, error: e.message };
        }
      }

      // ── Tool: scrape_url ──
      async function scrapeUrl(url: string): Promise<{ success: boolean; content?: string; finalUrl?: string; instagramActivity?: any; error?: string }> {
        try {
          const ctrl = new AbortController();
          const t = setTimeout(() => ctrl.abort(), 12000);
          const r = await fetch(url, {
            signal: ctrl.signal,
            headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36' },
          });
          clearTimeout(t);
          const html = await r.text();

          // Instagram-specific: extract last post timestamp
          if (url.includes('instagram.com')) {
            const tsMatches = html.match(/"timestamp":(\d{10})/g) || [];
            const tts = tsMatches.map((m: string) => parseInt(m.replace('"timestamp":', ''))).sort((a: number, b: number) => b - a);
            if (tts.length > 0) {
              const mostRecent = new Date(tts[0] * 1000);
              const daysSince = Math.round((Date.now() - mostRecent.getTime()) / 86400000);
              return {
                success: true,
                finalUrl: r.url,
                instagramActivity: { lastPostDate: mostRecent.toISOString().split('T')[0], daysSinceLastPost: daysSince, postsFound: tts.length },
                content: `Instagram account found. Last post: ${mostRecent.toLocaleDateString('en-US')} (${daysSince} days ago). Status: ${daysSince < 365 ? 'ACTIVE' : 'INACTIVE — last post over a year ago'}.`,
              };
            }
            if (r.status === 200) {
              return { success: true, finalUrl: r.url, content: `Instagram page loaded (HTTP 200) but post timestamps not found in page — account may require login to view posts. Account appears to exist.` };
            }
            return { success: false, error: `Instagram returned HTTP ${r.status}` };
          }

          // General page text extraction
          const text = html
            .replace(/<script[\s\S]*?<\/script>/gi, '')
            .replace(/<style[\s\S]*?<\/style>/gi, '')
            .replace(/<[^>]+>/g, ' ')
            .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
            .replace(/\s+/g, ' ').trim().slice(0, 4000);
          return { success: true, content: text, finalUrl: r.url };
        } catch (e: any) {
          return { success: false, error: e.message };
        }
      }

      // ── Tool: search_web (DuckDuckGo) ──
      async function searchWeb(query: string): Promise<{ results: { title: string; url: string }[]; error?: string }> {
        try {
          const ctrl = new AbortController();
          const t = setTimeout(() => ctrl.abort(), 10000);
          const r = await fetch('https://html.duckduckgo.com/html/', {
            method: 'POST',
            signal: ctrl.signal,
            headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36', 'Content-Type': 'application/x-www-form-urlencoded' },
            body: `q=${encodeURIComponent(query)}&kl=us-en`,
          });
          clearTimeout(t);
          const html = await r.text();
          const results: { title: string; url: string }[] = [];
          // Extract encoded URLs from DDG's redirect links
          const pattern = /uddg=([^&">\s]+)/g;
          let m;
          while ((m = pattern.exec(html)) !== null && results.length < 6) {
            try {
              const url = decodeURIComponent(m[1]);
              if (url.startsWith('http') && !url.includes('duckduckgo.com') && !results.some(r => r.url === url)) {
                results.push({ title: url, url });
              }
            } catch {}
          }
          return { results };
        } catch (e: any) {
          return { results: [], error: e.message };
        }
      }

      // ── Tool schema ──
      const tools: any[] = [
        {
          name: "validate_url",
          description: "HEAD-check a URL to see if it is live (HTTP < 400). Fast and cheap — use to confirm any URL before scraping.",
          input_schema: { type: "object", properties: { url: { type: "string" } }, required: ["url"] },
        },
        {
          name: "scrape_url",
          description: "Fetch the full page content. For Instagram URLs this also extracts the last post date. Use after validate_url confirms a page is live.",
          input_schema: { type: "object", properties: { url: { type: "string" } }, required: ["url"] },
        },
        {
          name: "search_web",
          description: "Search DuckDuckGo for the builder. Use when no website or Instagram URL is known, or to discover additional URLs. Returns up to 6 result URLs.",
          input_schema: { type: "object", properties: { query: { type: "string", description: "Search query, e.g. 'Timber Wolf Furniture Portland Oregon'" } }, required: ["query"] },
        },
        {
          name: "complete_review",
          description: "Save the review to the database. MUST be called as the final action.",
          input_schema: {
            type: "object",
            properties: {
              status: { type: "string", enum: ["agent_valid", "agent_rejected"] },
              rejectionReason: { type: "string", description: "Required if status=agent_rejected. Why it was rejected (e.g. 'website returns 404', 'Instagram inactive 18 months', 'no web presence found')." },
              websiteUrl: { type: "string" },
              instagramUrl: { type: "string" },
              facebookUrl: { type: "string" },
              tiktokUrl: { type: "string" },
              pinterestUrl: { type: "string" },
              etsyUrl: { type: "string" },
              bio: { type: "string" },
              specialties: { type: "array", items: { type: "string" } },
              region: { type: "string", enum: ["Northeast", "Southeast", "Midwest", "West Coast", "Southwest"] },
              reviewSummary: { type: "string", description: "1-2 sentence plain-English summary for the Last Review Comments field." },
              agentNotes: { type: "string", description: "Full detailed research log: every URL checked, what was found, reasoning." },
            },
            required: ["status", "reviewSummary", "agentNotes"],
          },
        },
      ];

      const today = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
      const systemPrompt = `You are an AI research agent for "Built In By For", a furniture marketplace. Today is ${today}.

Your job: review a builder's web presence and decide if they are agent_valid or agent_rejected.

PROCESS:
1. If a website URL is provided, validate_url it first. If live, scrape_url to confirm it belongs to this builder.
2. If an Instagram URL is provided, validate_url it. If live, scrape_url — this extracts the last post date.
3. If NO website AND NO Instagram exist, use search_web with the builder name + location to find them.
4. You may also search for missing social/web URLs if useful.
5. Call complete_review as your final action.

DECISION RULES:
- agent_valid: website returns HTTP 200 OR Instagram has posts within the past 12 months (< 365 days ago)
- agent_rejected: website is dead/missing AND (no Instagram OR Instagram last post > 365 days ago OR Instagram not found)

IMPORTANT:
- Only include URLs you personally validated as live
- Always mention the specific HTTP status and last post date in agentNotes
- reviewSummary should be concise: "Website live at woodshop.com. Instagram active, last post 45 days ago." or "Website returns 404. Instagram last posted 2 years ago — rejected."
- If rejecting, state the exact reason in rejectionReason`;

      const userMsg = `Review this builder:

Name: ${b.business_name}
Location: ${b.location}${b.zip_code ? ` (${b.zip_code})` : ''}
${b.website_url ? `Website on file: ${b.website_url}` : 'No website on file'}
${b.instagram_url ? `Instagram on file: ${b.instagram_url}` : 'No Instagram on file'}
${b.facebook_url ? `Facebook on file: ${b.facebook_url}` : ''}
${b.etsy_url ? `Etsy on file: ${b.etsy_url}` : ''}
${b.tiktok_url ? `TikTok on file: ${b.tiktok_url}` : ''}`;

      // ── Agentic loop ──
      const messages: any[] = [{ role: "user", content: userMsg }];
      let reviewResult: any = null;
      const MAX_ITER = 14;

      for (let i = 0; i < MAX_ITER; i++) {
        const response = await anthropic.messages.create({
          model: "claude-opus-4-5",
          max_tokens: 2048,
          system: systemPrompt,
          tools,
          messages,
        });

        messages.push({ role: "assistant", content: response.content });
        if (response.stop_reason === "end_turn") break;

        if (response.stop_reason === "tool_use") {
          const toolResults: any[] = [];
          for (const block of response.content as any[]) {
            if (block.type !== "tool_use") continue;
            let result: any;
            if (block.name === "validate_url") result = await validateUrl(block.input.url);
            else if (block.name === "scrape_url") result = await scrapeUrl(block.input.url);
            else if (block.name === "search_web") result = await searchWeb(block.input.query);
            else if (block.name === "complete_review") { reviewResult = block.input; result = { saved: true }; }
            toolResults.push({ type: "tool_result", tool_use_id: block.id, content: JSON.stringify(result) });
          }
          messages.push({ role: "user", content: toolResults });
          if (reviewResult) break;
        }
      }

      // ── Apply review to DB ──
      if (reviewResult) {
        const setClauses: string[] = [];
        const params: any[] = [];
        let idx = 1;

        // URL + profile fields
        const urlFields: Record<string, string> = {
          websiteUrl: "website_url", instagramUrl: "instagram_url",
          facebookUrl: "facebook_url", tiktokUrl: "tiktok_url",
          pinterestUrl: "pinterest_url", etsyUrl: "etsy_url",
          bio: "bio", region: "region",
        };
        for (const [key, col] of Object.entries(urlFields)) {
          if (reviewResult[key]) { setClauses.push(`${col} = $${idx++}`); params.push(reviewResult[key]); }
        }
        if (Array.isArray(reviewResult.specialties) && reviewResult.specialties.length > 0) {
          setClauses.push(`specialties = $${idx++}`); params.push(JSON.stringify(reviewResult.specialties));
        }

        // Status
        setClauses.push(`status = $${idx++}`);
        params.push(reviewResult.status || "agent_valid");

        // last_review_date = today
        setClauses.push(`last_review_date = $${idx++}`);
        params.push(new Date());

        // last_review_comments = short summary
        const summary = reviewResult.reviewSummary || reviewResult.agentNotes?.slice(0, 300) || '';
        setClauses.push(`last_review_comments = $${idx++}`);
        params.push(summary);

        // last_agent_review = now
        setClauses.push(`last_agent_review = $${idx++}`);
        params.push(new Date());

        // agent_notes = full log
        setClauses.push(`agent_notes = $${idx++}`);
        params.push(reviewResult.agentNotes || '');

        params.push(builderId);
        await pool.query(`UPDATE builders SET ${setClauses.join(', ')} WHERE id = $${idx}`, params);

        const fieldsUpdated = [...Object.keys(urlFields).filter(k => reviewResult[k]), ...(reviewResult.specialties?.length ? ['specialties'] : [])];
        return res.json({
          success: true,
          builderName: b.business_name,
          status: reviewResult.status,
          rejectionReason: reviewResult.rejectionReason,
          reviewSummary: reviewResult.reviewSummary,
          fieldsUpdated,
          agentNotes: reviewResult.agentNotes,
        });
      }

      return res.json({ success: false, builderName: b.business_name, error: "Agent did not complete within iteration limit" });
    } catch (error) {
      console.error("Agent review error:", error);
      res.status(500).json({ error: "Agent review failed" });
    }
  });

  // ── AI Web Enrich ──────────────────────────────────────────────────────────
  app.post("/api/admin/builders/:id/enrich", requireAdminAuth, async (req: Request, res: Response) => {
    const builderId = parseInt(req.params.id);
    if (isNaN(builderId)) return res.status(400).json({ error: "Invalid builder ID" });

    try {
      const { rows } = await pool.query(
        `SELECT business_name, location, zip_code, bio, website_url, instagram_url,
                facebook_url, tiktok_url, pinterest_url, etsy_url, specialties, region
         FROM builders WHERE id = $1`,
        [builderId]
      );
      if (!rows[0]) return res.status(404).json({ error: "Builder not found" });

      const b = rows[0];
      if (!process.env.ANTHROPIC_API_KEY) return res.status(503).json({ error: "Anthropic not configured" });

      const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

      const alreadyKnown: string[] = [];
      if (b.website_url) alreadyKnown.push(`website: ${b.website_url}`);
      if (b.instagram_url) alreadyKnown.push(`instagram: ${b.instagram_url}`);
      if (b.facebook_url) alreadyKnown.push(`facebook: ${b.facebook_url}`);
      if (b.tiktok_url) alreadyKnown.push(`tiktok: ${b.tiktok_url}`);
      if (b.pinterest_url) alreadyKnown.push(`pinterest: ${b.pinterest_url}`);
      if (b.etsy_url) alreadyKnown.push(`etsy: ${b.etsy_url}`);

      const prompt = `Research the furniture maker or woodworker business called "${b.business_name}" based in ${b.location}${b.zip_code ? ` (${b.zip_code})` : ""}.

${alreadyKnown.length > 0 ? `We already have: ${alreadyKnown.join(", ")}. Only suggest fields we don't already have.` : ""}

Return ONLY a valid JSON object (no markdown, no explanation) with any of these fields you can find with confidence:
{
  "websiteUrl": "https://...",
  "instagramUrl": "https://www.instagram.com/...",
  "facebookUrl": "https://www.facebook.com/...",
  "tiktokUrl": "https://www.tiktok.com/...",
  "pinterestUrl": "https://www.pinterest.com/...",
  "etsyUrl": "https://www.etsy.com/shop/...",
  "bio": "A short 1-2 sentence description of what this builder makes",
  "specialties": ["specialty1", "specialty2"],
  "region": "Northeast|Southeast|Midwest|West Coast|Southwest"
}

Only include fields you are confident about. Omit fields you cannot verify. If you don't recognize this specific business, return {}.`;

      const completion = await anthropic.messages.create({
        model: "claude-opus-4-5",
        max_tokens: 500,
        system: "You are a research assistant for a furniture marketplace. Return only valid JSON with no markdown or explanation.",
        messages: [{ role: "user", content: prompt }],
      });

      let suggestions: Record<string, unknown> = {};
      try {
        const raw = (completion.content[0] as { type: string; text: string })?.text || "{}";
        suggestions = JSON.parse(raw);
      } catch {
        suggestions = {};
      }

      // Strip out fields already populated
      if (b.website_url) delete suggestions.websiteUrl;
      if (b.instagram_url) delete suggestions.instagramUrl;
      if (b.facebook_url) delete suggestions.facebookUrl;
      if (b.tiktok_url) delete suggestions.tiktokUrl;
      if (b.pinterest_url) delete suggestions.pinterestUrl;
      if (b.etsy_url) delete suggestions.etsyUrl;

      res.json({ suggestions, builderName: b.business_name });
    } catch (error) {
      console.error("Enrich error:", error);
      res.status(500).json({ error: "Failed to enrich builder" });
    }
  });
}
