import { Express, Request, Response } from "express";
import { z } from "zod";
import path from "path";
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

  // ── Trust evidence review ─────────────────────────────────────────────────
  app.get("/api/admin/verification-evidence", requireAdminAuth, async (_req: Request, res: Response) => {
    try {
      const { rows } = await pool.query(
        `SELECT e.id, e.evidence_type AS "evidenceType", e.label,
                e.status, e.admin_notes AS "adminNotes", e.created_at AS "createdAt",
                e.reviewed_at AS "reviewedAt", b.id AS "builderId",
                b.business_name AS "businessName"
         FROM builder_verification_evidence e
         JOIN builders b ON b.id = e.builder_id
         ORDER BY CASE WHEN e.status = 'in_review' THEN 0 ELSE 1 END, e.created_at ASC`
      );
      res.json(rows.map((row: any) => ({
        ...row,
        fileUrl: `/api/admin/verification-evidence/${row.id}/file`,
      })));
    } catch (error) {
      console.error("Error loading verification evidence queue:", error);
      res.status(500).json({ error: "Could not load the evidence queue" });
    }
  });

  app.get("/api/admin/verification-evidence/:id/file", requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const evidenceId = Number(req.params.id);
      if (!Number.isInteger(evidenceId)) return res.status(400).json({ error: "Invalid evidence id" });
      const { rows } = await pool.query(
        `SELECT file_url, label FROM builder_verification_evidence WHERE id = $1 LIMIT 1`,
        [evidenceId]
      );
      const evidence = rows[0];
      if (!evidence?.file_url || typeof evidence.file_url !== "string") {
        return res.status(404).json({ error: "Evidence file not found" });
      }
      const privateRoot = path.resolve(process.cwd(), "private-uploads");
      const filePath = path.resolve(privateRoot, evidence.file_url);
      if (!filePath.startsWith(`${privateRoot}${path.sep}`)) {
        return res.status(400).json({ error: "Invalid evidence file" });
      }
      res.setHeader("X-Content-Type-Options", "nosniff");
      res.download(filePath, `verification-evidence-${evidenceId}${path.extname(filePath)}`, (error) => {
        if (error && !res.headersSent) res.status((error as any).statusCode || 404).json({ error: "Evidence file not found" });
      });
    } catch (error) {
      console.error("Error serving private evidence file:", error);
      res.status(500).json({ error: "Could not load evidence file" });
    }
  });

  app.patch("/api/admin/verification-evidence/:id", requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const evidenceId = Number(req.params.id);
      const status = String(req.body?.status ?? "");
      const adminNotes = typeof req.body?.adminNotes === "string" ? req.body.adminNotes.trim().slice(0, 4000) : null;
      const publicLabel = typeof req.body?.publicLabel === "string" ? req.body.publicLabel.trim().slice(0, 255) : null;
      if (!Number.isInteger(evidenceId) || !["reviewed", "not_approved", "in_review"].includes(status)) {
        return res.status(400).json({ error: "Use a valid evidence status." });
      }
      const { rows } = await pool.query(
        `UPDATE builder_verification_evidence
         SET status = $1, admin_notes = $2, reviewed_at = NOW(), reviewed_by = $3, updated_at = NOW()
         WHERE id = $4
         RETURNING builder_id, evidence_type, label`,
        [status, adminNotes || null, String(req.adminUser!.id), evidenceId]
      );
      const evidence = rows[0];
      if (!evidence) return res.status(404).json({ error: "Evidence not found" });

      const statusColumn = evidence.evidence_type === "insurance"
        ? "verification_insurance_status"
        : "verification_license_status";
      const labelColumn = evidence.evidence_type === "insurance"
        ? "verification_insurance_label"
        : "verification_license_label";
      await pool.query(
        `UPDATE builders SET ${statusColumn} = $1, ${labelColumn} = $2, verification_reviewed_at = NOW(),
           verification_reviewed_by = $3, updated_at = NOW() WHERE id = $4`,
        [status, status === "reviewed" ? (publicLabel || evidence.label) : null, String(req.adminUser!.id), evidence.builder_id]
      );
      await pool.query(
        `UPDATE admin_tasks SET status = $1, assigned_to = $2, updated_at = NOW()
         WHERE task_type = 'verification_evidence' AND metadata->>'evidenceId' = $3`,
        [status === "in_review" ? "in_progress" : "completed", req.adminUser!.id, String(evidenceId)]
      );
      await AdminAuthService.logActivity(
        req.adminUser!.id, "review_verification_evidence", "builder_verification_evidence",
        String(evidenceId), { status, evidenceType: evidence.evidence_type }, req
      );
      res.json({ ok: true, status });
    } catch (error) {
      console.error("Error reviewing verification evidence:", error);
      res.status(500).json({ error: "Could not update verification evidence" });
    }
  });

  // ── Human-led order concern workflow ──────────────────────────────────────
  app.get("/api/admin/order-disputes", requireAdminAuth, async (_req: Request, res: Response) => {
    try {
      const { rows } = await pool.query(
        `SELECT d.id, d.order_id AS "orderId", d.reason, d.details, d.status,
                d.admin_notes AS "adminNotes", d.created_at AS "createdAt",
                d.reviewed_at AS "reviewedAt", o.title AS "orderTitle",
                b.business_name AS "builderName"
         FROM order_disputes d
         JOIN orders o ON o.id = d.order_id
         LEFT JOIN builders b ON b.id = o.builder_id
         ORDER BY CASE WHEN d.status IN ('open', 'in_review', 'reopened') THEN 0 ELSE 1 END, d.created_at ASC`
      );
      res.json(rows);
    } catch (error) {
      console.error("Error loading order concern queue:", error);
      res.status(500).json({ error: "Could not load order concerns" });
    }
  });

  app.patch("/api/admin/order-disputes/:id", requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const disputeId = Number(req.params.id);
      const status = String(req.body?.status ?? "");
      const adminNotes = typeof req.body?.adminNotes === "string" ? req.body.adminNotes.trim().slice(0, 4000) : null;
      const publicNote = typeof req.body?.publicNote === "string" ? req.body.publicNote.trim().slice(0, 1000) : "";
      if (!Number.isInteger(disputeId) || !["open", "in_review", "resolved", "reopened"].includes(status)) {
        return res.status(400).json({ error: "Use a valid concern status." });
      }
      const { rows } = await pool.query(
        `UPDATE order_disputes
         SET status = $1, admin_notes = $2, reviewed_at = NOW(), reviewed_by = $3, updated_at = NOW()
         WHERE id = $4
         RETURNING order_id, reporter_id, reason`,
        [status, adminNotes || null, String(req.adminUser!.id), disputeId]
      );
      const dispute = rows[0];
      if (!dispute) return res.status(404).json({ error: "Order concern not found" });
      const note = publicNote || (
        status === "resolved"
          ? "A support team member completed their review. Check your order messages for any next steps."
          : "A support team member updated the review status of your concern."
      );
      await pool.query(
        `INSERT INTO order_dispute_events (dispute_id, actor_type, actor_id, event_type, note)
         VALUES ($1, 'admin', $2, $3, $4)`,
        [disputeId, String(req.adminUser!.id), status, note]
      );
      await pool.query(
        `INSERT INTO buyer_notifications (user_id, order_id, title, message)
         VALUES ($1, $2, 'Order concern update', $3)`,
        [dispute.reporter_id, dispute.order_id, note]
      );
      await pool.query(
        `UPDATE admin_tasks SET status = $1, assigned_to = $2, updated_at = NOW()
         WHERE task_type = 'order_dispute' AND metadata->>'disputeId' = $3`,
        [status === "resolved" ? "completed" : "in_progress", req.adminUser!.id, String(disputeId)]
      );
      await AdminAuthService.logActivity(
        req.adminUser!.id, "update_order_dispute", "order_dispute", String(disputeId),
        { status, hasPublicNote: Boolean(publicNote) }, req
      );
      res.json({ ok: true, status });
    } catch (error) {
      console.error("Error updating order concern:", error);
      res.status(500).json({ error: "Could not update order concern" });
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
        nearestCity: r.nearest_city,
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
        latitude: r.latitude,
        longitude: r.longitude,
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
        verificationIdentityStatus: r.verification_identity_status,
        verificationWorkSamplesStatus: r.verification_work_samples_status,
        verificationReferencesStatus: r.verification_references_status,
        verificationInsuranceStatus: r.verification_insurance_status,
        verificationLicenseStatus: r.verification_license_status,
        verificationInsuranceLabel: r.verification_insurance_label,
        verificationLicenseLabel: r.verification_license_label,
        verificationReviewedAt: r.verification_reviewed_at,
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
        location: "location", region: "region", nearestCity: "nearest_city", bio: "bio",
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
        verificationIdentityStatus: "verification_identity_status",
        verificationWorkSamplesStatus: "verification_work_samples_status",
        verificationReferencesStatus: "verification_references_status",
        verificationInsuranceStatus: "verification_insurance_status",
        verificationLicenseStatus: "verification_license_status",
        verificationInsuranceLabel: "verification_insurance_label",
        verificationLicenseLabel: "verification_license_label",
      };

      const hasVerificationUpdate = [
        "verificationIdentityStatus",
        "verificationWorkSamplesStatus",
        "verificationReferencesStatus",
        "verificationInsuranceStatus",
        "verificationLicenseStatus",
        "verificationInsuranceLabel",
        "verificationLicenseLabel",
      ].some((field) => field in updates);
      if (hasVerificationUpdate) {
        updates.verificationReviewedAt = new Date().toISOString();
        updates.verificationReviewedBy = req.adminUser!.id?.toString() ?? null;
        fieldMap.verificationReviewedAt = "verification_reviewed_at";
        fieldMap.verificationReviewedBy = "verification_reviewed_by";
      }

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
        nearestCity: r.nearest_city,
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
        latitude: r.latitude,
        longitude: r.longitude,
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
        verificationIdentityStatus: r.verification_identity_status,
        verificationWorkSamplesStatus: r.verification_work_samples_status,
        verificationReferencesStatus: r.verification_references_status,
        verificationInsuranceStatus: r.verification_insurance_status,
        verificationLicenseStatus: r.verification_license_status,
        verificationInsuranceLabel: r.verification_insurance_label,
        verificationLicenseLabel: r.verification_license_label,
        verificationReviewedAt: r.verification_reviewed_at,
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
      location: "location", region: "region", nearestCity: "nearest_city", bio: "bio",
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
  // ── Nearest City Enrichment ─────────────────────────────────────────────────
  app.post("/api/admin/builders/enrich-nearest-city", requireAdminAuth, async (req: Request, res: Response) => {
    // Haversine distance in miles
    function haversineMiles(lat1: number, lon1: number, lat2: number, lon2: number): number {
      const R = 3958.8;
      const dLat = (lat2 - lat1) * Math.PI / 180;
      const dLon = (lon2 - lon1) * Math.PI / 180;
      const a = Math.sin(dLat / 2) ** 2 +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
      return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }

    const CITIES: { name: string; lat: number; lng: number }[] = [
      { name: "New York, NY", lat: 40.7128, lng: -74.0060 },
      { name: "Los Angeles, CA", lat: 34.0522, lng: -118.2437 },
      { name: "Chicago, IL", lat: 41.8781, lng: -87.6298 },
      { name: "Houston, TX", lat: 29.7604, lng: -95.3698 },
      { name: "Phoenix, AZ", lat: 33.4484, lng: -112.0740 },
      { name: "Philadelphia, PA", lat: 39.9526, lng: -75.1652 },
      { name: "San Antonio, TX", lat: 29.4241, lng: -98.4936 },
      { name: "San Diego, CA", lat: 32.7157, lng: -117.1611 },
      { name: "Dallas, TX", lat: 32.7767, lng: -96.7970 },
      { name: "San Jose, CA", lat: 37.3382, lng: -121.8863 },
      { name: "Austin, TX", lat: 30.2672, lng: -97.7431 },
      { name: "Jacksonville, FL", lat: 30.3322, lng: -81.6557 },
      { name: "Fort Worth, TX", lat: 32.7555, lng: -97.3308 },
      { name: "Columbus, OH", lat: 39.9612, lng: -82.9988 },
      { name: "Charlotte, NC", lat: 35.2271, lng: -80.8431 },
      { name: "Indianapolis, IN", lat: 39.7684, lng: -86.1581 },
      { name: "San Francisco, CA", lat: 37.7749, lng: -122.4194 },
      { name: "Seattle, WA", lat: 47.6062, lng: -122.3321 },
      { name: "Denver, CO", lat: 39.7392, lng: -104.9903 },
      { name: "Nashville, TN", lat: 36.1627, lng: -86.7816 },
      { name: "Oklahoma City, OK", lat: 35.4676, lng: -97.5164 },
      { name: "El Paso, TX", lat: 31.7619, lng: -106.4850 },
      { name: "Washington, DC", lat: 38.9072, lng: -77.0369 },
      { name: "Las Vegas, NV", lat: 36.1699, lng: -115.1398 },
      { name: "Louisville, KY", lat: 38.2527, lng: -85.7585 },
      { name: "Memphis, TN", lat: 35.1495, lng: -90.0490 },
      { name: "Portland, OR", lat: 45.5051, lng: -122.6750 },
      { name: "Baltimore, MD", lat: 39.2904, lng: -76.6122 },
      { name: "Milwaukee, WI", lat: 43.0389, lng: -87.9065 },
      { name: "Albuquerque, NM", lat: 35.0844, lng: -106.6504 },
      { name: "Tucson, AZ", lat: 32.2226, lng: -110.9747 },
      { name: "Fresno, CA", lat: 36.7378, lng: -119.7871 },
      { name: "Sacramento, CA", lat: 38.5816, lng: -121.4944 },
      { name: "Mesa, AZ", lat: 33.4152, lng: -111.8315 },
      { name: "Kansas City, MO", lat: 39.0997, lng: -94.5786 },
      { name: "Atlanta, GA", lat: 33.7490, lng: -84.3880 },
      { name: "Omaha, NE", lat: 41.2565, lng: -95.9345 },
      { name: "Colorado Springs, CO", lat: 38.8339, lng: -104.8214 },
      { name: "Raleigh, NC", lat: 35.7796, lng: -78.6382 },
      { name: "Long Beach, CA", lat: 33.7701, lng: -118.1937 },
      { name: "Virginia Beach, VA", lat: 36.8529, lng: -75.9780 },
      { name: "Minneapolis, MN", lat: 44.9778, lng: -93.2650 },
      { name: "Tampa, FL", lat: 27.9506, lng: -82.4572 },
      { name: "New Orleans, LA", lat: 29.9511, lng: -90.0715 },
      { name: "Honolulu, HI", lat: 21.3069, lng: -157.8583 },
      { name: "Anaheim, CA", lat: 33.8366, lng: -117.9143 },
      { name: "Lexington, KY", lat: 38.0406, lng: -84.5037 },
      { name: "Stockton, CA", lat: 37.9577, lng: -121.2908 },
      { name: "St. Paul, MN", lat: 44.9537, lng: -93.0900 },
      { name: "Cincinnati, OH", lat: 39.1031, lng: -84.5120 },
      { name: "St. Louis, MO", lat: 38.6270, lng: -90.1994 },
      { name: "Pittsburgh, PA", lat: 40.4406, lng: -79.9959 },
      { name: "Anchorage, AK", lat: 61.2181, lng: -149.9003 },
      { name: "Greensboro, NC", lat: 36.0726, lng: -79.7920 },
      { name: "Plano, TX", lat: 33.0198, lng: -96.6989 },
      { name: "Lincoln, NE", lat: 40.8136, lng: -96.7026 },
      { name: "Buffalo, NY", lat: 42.8864, lng: -78.8784 },
      { name: "Fort Wayne, IN", lat: 41.0793, lng: -85.1394 },
      { name: "Jersey City, NJ", lat: 40.7178, lng: -74.0431 },
      { name: "Chula Vista, CA", lat: 32.6401, lng: -117.0842 },
      { name: "Orlando, FL", lat: 28.5383, lng: -81.3792 },
      { name: "St. Petersburg, FL", lat: 27.7676, lng: -82.6403 },
      { name: "Norfolk, VA", lat: 36.8508, lng: -76.2859 },
      { name: "Chandler, AZ", lat: 33.3062, lng: -111.8413 },
      { name: "Laredo, TX", lat: 27.5306, lng: -99.4803 },
      { name: "Madison, WI", lat: 43.0731, lng: -89.4012 },
      { name: "Durham, NC", lat: 35.9940, lng: -78.8986 },
      { name: "Lubbock, TX", lat: 33.5779, lng: -101.8552 },
      { name: "Winston-Salem, NC", lat: 36.0999, lng: -80.2442 },
      { name: "Garland, TX", lat: 32.9126, lng: -96.6389 },
      { name: "Glendale, AZ", lat: 33.5387, lng: -112.1860 },
      { name: "Hialeah, FL", lat: 25.8576, lng: -80.2781 },
      { name: "Reno, NV", lat: 39.5296, lng: -119.8138 },
      { name: "Baton Rouge, LA", lat: 30.4515, lng: -91.1871 },
      { name: "Irvine, CA", lat: 33.6846, lng: -117.8265 },
      { name: "Chesapeake, VA", lat: 36.7682, lng: -76.2875 },
      { name: "Irving, TX", lat: 32.8140, lng: -96.9489 },
      { name: "Scottsdale, AZ", lat: 33.4942, lng: -111.9261 },
      { name: "North Las Vegas, NV", lat: 36.1989, lng: -115.1175 },
      { name: "Fremont, CA", lat: 37.5485, lng: -121.9886 },
      { name: "Gilbert, AZ", lat: 33.3528, lng: -111.7890 },
      { name: "San Bernardino, CA", lat: 34.1083, lng: -117.2898 },
      { name: "Birmingham, AL", lat: 33.5207, lng: -86.8025 },
      { name: "Rochester, NY", lat: 43.1566, lng: -77.6088 },
      { name: "Richmond, VA", lat: 37.5407, lng: -77.4360 },
      { name: "Spokane, WA", lat: 47.6588, lng: -117.4260 },
      { name: "Des Moines, IA", lat: 41.5868, lng: -93.6250 },
      { name: "Montgomery, AL", lat: 32.3668, lng: -86.2999 },
      { name: "Modesto, CA", lat: 37.6391, lng: -120.9969 },
      { name: "Fayetteville, NC", lat: 35.0527, lng: -78.8784 },
      { name: "Tacoma, WA", lat: 47.2529, lng: -122.4443 },
      { name: "Shreveport, LA", lat: 32.5252, lng: -93.7502 },
      { name: "Fontana, CA", lat: 34.0922, lng: -117.4350 },
      { name: "Glendale, CA", lat: 34.1425, lng: -118.2551 },
      { name: "Akron, OH", lat: 41.0814, lng: -81.5190 },
      { name: "Huntington Beach, CA", lat: 33.6595, lng: -117.9988 },
      { name: "Little Rock, AR", lat: 34.7465, lng: -92.2896 },
      { name: "Columbus, GA", lat: 32.4610, lng: -84.9877 },
      { name: "Grand Rapids, MI", lat: 42.9634, lng: -85.6681 },
      { name: "Salt Lake City, UT", lat: 40.7608, lng: -111.8910 },
      { name: "Tallahassee, FL", lat: 30.4518, lng: -84.2807 },
      { name: "Providence, RI", lat: 41.8240, lng: -71.4128 },
      { name: "Huntsville, AL", lat: 34.7304, lng: -86.5861 },
      { name: "Worcester, MA", lat: 42.2626, lng: -71.8023 },
      { name: "Knoxville, TN", lat: 35.9606, lng: -83.9207 },
      { name: "Brownsville, TX", lat: 25.9017, lng: -97.4975 },
      { name: "Santa Ana, CA", lat: 33.7455, lng: -117.8677 },
      { name: "Aurora, CO", lat: 39.7294, lng: -104.8319 },
      { name: "Anaheim, CA", lat: 33.8366, lng: -117.9143 },
      { name: "Columbus, SC", lat: 34.0007, lng: -81.0348 },
      { name: "Cape Coral, FL", lat: 26.5629, lng: -81.9495 },
      { name: "Tempe, AZ", lat: 33.4255, lng: -111.9400 },
      { name: "Springfield, MO", lat: 37.2090, lng: -93.2923 },
      { name: "Garden Grove, CA", lat: 33.7743, lng: -117.9378 },
      { name: "Oceanside, CA", lat: 33.1959, lng: -117.3795 },
      { name: "Fort Collins, CO", lat: 40.5853, lng: -105.0844 },
      { name: "Eugene, OR", lat: 44.0521, lng: -123.0868 },
      { name: "Chattanooga, TN", lat: 35.0456, lng: -85.3097 },
      { name: "Oxnard, CA", lat: 34.1975, lng: -119.1771 },
      { name: "Hartford, CT", lat: 41.7658, lng: -72.6851 },
      { name: "Yonkers, NY", lat: 40.9312, lng: -73.8988 },
      { name: "Springfield, MA", lat: 42.1015, lng: -72.5898 },
      { name: "Savannah, GA", lat: 32.0835, lng: -81.0998 },
      { name: "Peoria, IL", lat: 40.6936, lng: -89.5890 },
      { name: "Aurora, IL", lat: 41.7606, lng: -88.3201 },
      { name: "Pasadena, TX", lat: 29.6911, lng: -95.2091 },
      { name: "Pomona, CA", lat: 34.0553, lng: -117.7501 },
      { name: "Lakewood, CO", lat: 39.7047, lng: -105.0814 },
      { name: "Hayward, CA", lat: 37.6688, lng: -122.0808 },
      { name: "Torrance, CA", lat: 33.8358, lng: -118.3406 },
      { name: "Vancouver, WA", lat: 45.6387, lng: -122.6615 },
      { name: "Salinas, CA", lat: 36.6777, lng: -121.6555 },
      { name: "Dayton, OH", lat: 39.7589, lng: -84.1916 },
      { name: "Manchester, NH", lat: 42.9956, lng: -71.4548 },
      { name: "Boston, MA", lat: 42.3601, lng: -71.0589 },
      { name: "Detroit, MI", lat: 42.3314, lng: -83.0458 },
      { name: "Miami, FL", lat: 25.7617, lng: -80.1918 },
      { name: "Tucson, AZ", lat: 32.2226, lng: -110.9747 },
      { name: "Charleston, SC", lat: 32.7765, lng: -79.9311 },
      { name: "Columbia, SC", lat: 34.0007, lng: -81.0348 },
      { name: "Columbia, MO", lat: 38.9517, lng: -92.3341 },
      { name: "Asheville, NC", lat: 35.5951, lng: -82.5515 },
      { name: "Boise, ID", lat: 43.6150, lng: -116.2023 },
      { name: "Olympia, WA", lat: 47.0379, lng: -122.9007 },
      { name: "Concord, NH", lat: 43.2081, lng: -71.5376 },
      { name: "Burlington, VT", lat: 44.4759, lng: -73.2121 },
      { name: "Portland, ME", lat: 43.6591, lng: -70.2568 },
      { name: "Fargo, ND", lat: 46.8772, lng: -96.7898 },
      { name: "Sioux Falls, SD", lat: 43.5446, lng: -96.7311 },
      { name: "Bismarck, ND", lat: 46.8083, lng: -100.7837 },
      { name: "Cheyenne, WY", lat: 41.1400, lng: -104.8202 },
      { name: "Billings, MT", lat: 45.7833, lng: -108.5007 },
    ];

    function findNearestCity(lat: number, lng: number): string | null {
      let nearest: { name: string; dist: number } | null = null;
      for (const city of CITIES) {
        const dist = haversineMiles(lat, lng, city.lat, city.lng);
        if (dist <= 100 && (!nearest || dist < nearest.dist)) {
          nearest = { name: city.name, dist };
        }
      }
      return nearest?.name ?? null;
    }

    try {
      const { rows: allBuilders } = await pool.query(
        `SELECT id, zip_code, location, latitude, longitude, nearest_city FROM builders ORDER BY id`
      );

      let updated = 0, geocoded = 0, noMatch = 0, skipped = 0;
      const errors: string[] = [];

      for (const b of allBuilders) {
        let lat = b.latitude ? parseFloat(b.latitude) : null;
        let lng = b.longitude ? parseFloat(b.longitude) : null;

        // Geocode from ZIP if missing coords
        if ((!lat || !lng || lat === 0 || lng === 0) && b.zip_code) {
          try {
            await new Promise(r => setTimeout(r, 1100)); // respect Nominatim 1 req/s
            const geoRes = await fetch(
              `https://nominatim.openstreetmap.org/search?postalcode=${encodeURIComponent(b.zip_code)}&countrycodes=us&format=json&limit=1`,
              { headers: { 'User-Agent': 'BuiltInByFor-Admin/1.0' } }
            );
            const geoData = await geoRes.json() as any[];
            if (geoData[0]) {
              lat = parseFloat(geoData[0].lat);
              lng = parseFloat(geoData[0].lon);
              await pool.query(
                `UPDATE builders SET latitude = $1, longitude = $2 WHERE id = $3`,
                [lat, lng, b.id]
              );
              geocoded++;
            }
          } catch { /* skip geocoding errors */ }
        }

        // Fallback: geocode from location string (e.g. "Seattle, WA") when no ZIP
        if ((!lat || !lng || lat === 0 || lng === 0) && b.location &&
            !b.location.toLowerCase().startsWith('unknown')) {
          try {
            await new Promise(r => setTimeout(r, 1100));
            const geoRes = await fetch(
              `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(b.location + ', USA')}&countrycodes=us&format=json&limit=1`,
              { headers: { 'User-Agent': 'BuiltInByFor-Admin/1.0' } }
            );
            const geoData = await geoRes.json() as any[];
            if (geoData[0]) {
              lat = parseFloat(geoData[0].lat);
              lng = parseFloat(geoData[0].lon);
              await pool.query(
                `UPDATE builders SET latitude = $1, longitude = $2 WHERE id = $3`,
                [lat, lng, b.id]
              );
              geocoded++;
            }
          } catch { /* skip geocoding errors */ }
        }

        if (!lat || !lng) { skipped++; continue; }

        const city = findNearestCity(lat, lng);
        if (!city) { noMatch++; continue; }
        if (b.nearest_city === city) { skipped++; continue; }

        await pool.query(`UPDATE builders SET nearest_city = $1 WHERE id = $2`, [city, b.id]);
        updated++;
      }

      res.json({ updated, geocoded, noMatch, skipped, total: allBuilders.length });
    } catch (e: any) {
      console.error("enrich-nearest-city error:", e);
      res.status(500).json({ error: e.message });
    }
  });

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
      const validateUrl = async (url: string): Promise<{ live: boolean; httpStatus: number; finalUrl: string; error?: string }> => {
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
      };

      // ── Tool: scrape_url ──
      const scrapeUrl = async (url: string): Promise<{ success: boolean; content?: string; finalUrl?: string; instagramActivity?: any; error?: string }> => {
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
      };

      // ── Tool: search_web (DuckDuckGo) ──
      const searchWeb = async (query: string): Promise<{ results: { title: string; url: string }[]; error?: string }> => {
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
      };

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
