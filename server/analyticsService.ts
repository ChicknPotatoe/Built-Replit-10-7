import { pool } from "./db";
import { Request } from "express";

export class AnalyticsService {
  static async logEvent(
    eventType: string,
    data: {
      userId?: string;
      builderId?: number;
      orderId?: string;
      sessionId?: string;
      metadata?: any;
      ipAddress?: string;
      userAgent?: string;
    }
  ): Promise<void> {
    try {
      await pool.query(
        `INSERT INTO site_usage_log (event_type, user_id, builder_id, order_id, session_id, metadata, ip_address, user_agent)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          eventType,
          data.userId ?? null,
          data.builderId ?? null,
          data.orderId ?? null,
          data.sessionId ?? null,
          data.metadata ? JSON.stringify(data.metadata) : null,
          data.ipAddress ?? null,
          data.userAgent ?? null,
        ]
      );
    } catch (error) {
      console.error("Failed to log event:", error);
    }
  }

  static async logEventFromRequest(
    eventType: string,
    req: Request,
    data: {
      userId?: string;
      builderId?: number;
      orderId?: string;
      metadata?: any;
    }
  ): Promise<void> {
    await this.logEvent(eventType, {
      ...data,
      sessionId: req.sessionID,
      ipAddress: req.ip || (req.headers["x-forwarded-for"] as string) || "unknown",
      userAgent: req.headers["user-agent"],
    });
  }

  static async createTask(
    taskType: string,
    title: string,
    description: string,
    data: {
      userId?: string;
      builderId?: number;
      orderId?: string;
      priority?: "low" | "medium" | "high" | "urgent";
      assignedTo?: number;
      createdBy?: number;
      dueDate?: Date;
      metadata?: any;
    }
  ): Promise<any> {
    const { rows } = await pool.query(
      `INSERT INTO admin_tasks (task_type, title, description, priority, user_id, builder_id, order_id, assigned_to, created_by, due_date, metadata)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING *`,
      [
        taskType,
        title,
        description,
        data.priority ?? "medium",
        data.userId ?? null,
        data.builderId ?? null,
        data.orderId ?? null,
        data.assignedTo ?? null,
        data.createdBy ?? null,
        data.dueDate ?? null,
        data.metadata ? JSON.stringify(data.metadata) : null,
      ]
    );
    return rows[0];
  }

  static async getDashboardMetrics(days: number = 30): Promise<{
    userRegistrations: number;
    builderRegistrations: number;
    ordersCreated: number;
    ordersCompleted: number;
    activeUsers: number;
    pendingTasks: number;
    marketplaceListings: number;
    marketplaceSales: number;
  }> {
    const since = new Date();
    since.setDate(since.getDate() - days);

    const [eventRes, tasksRes, usersRes, buildersRes, ordersRes, completedOrdersRes, listingsRes, salesRes] =
      await Promise.all([
        pool.query(
          `SELECT event_type, COUNT(*) AS count FROM site_usage_log
           WHERE created_at >= $1 GROUP BY event_type`,
          [since]
        ),
        pool.query(`SELECT COUNT(*) AS count FROM admin_tasks WHERE status = 'pending'`),
        pool.query(`SELECT COUNT(*) AS count FROM users`),
        pool.query(`SELECT COUNT(*) AS count FROM builders`),
        pool.query(`SELECT COUNT(*) AS count FROM orders`),
        pool.query(`SELECT COUNT(*) AS count FROM orders WHERE status = 'completed'`),
        pool.query(`SELECT COUNT(*) AS count FROM marketplace_listings`),
        pool.query(`SELECT COUNT(*) AS count FROM marketplace_transactions WHERE status = 'completed'`),
      ]);

    const eventMap: Record<string, number> = {};
    for (const row of eventRes.rows) {
      eventMap[row.event_type] = parseInt(row.count);
    }

    return {
      userRegistrations: eventMap["user_registered"] ?? 0,
      builderRegistrations: eventMap["builder_registered"] ?? 0,
      ordersCreated: eventMap["order_created"] ?? 0,
      ordersCompleted: eventMap["order_completed"] ?? 0,
      activeUsers: eventMap["user_login"] ?? 0,
      pendingTasks: parseInt(tasksRes.rows[0]?.count ?? "0"),
      marketplaceListings: parseInt(listingsRes.rows[0]?.count ?? "0"),
      marketplaceSales: parseInt(salesRes.rows[0]?.count ?? "0"),
    };
  }

  static async getRecentActivity(limit: number = 50): Promise<any[]> {
    const { rows } = await pool.query(
      `SELECT * FROM site_usage_log ORDER BY created_at DESC LIMIT $1`,
      [limit]
    );
    return rows.map((r: any) => ({
      id: r.id,
      eventType: r.event_type,
      userId: r.user_id,
      builderId: r.builder_id,
      orderId: r.order_id,
      sessionId: r.session_id,
      metadata: r.metadata,
      ipAddress: r.ip_address,
      userAgent: r.user_agent,
      createdAt: r.created_at,
    }));
  }

  static async getPendingTasks(limit: number = 20): Promise<any[]> {
    const { rows } = await pool.query(
      `SELECT * FROM admin_tasks WHERE status = 'pending' ORDER BY created_at DESC LIMIT $1`,
      [limit]
    );
    return rows.map((r: any) => ({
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
  }

  static async completeTask(taskId: number, adminId: number, notes?: string): Promise<void> {
    await pool.query(
      `UPDATE admin_tasks SET status = 'completed', completed_by = $1, completed_at = NOW(), notes = $2, updated_at = NOW()
       WHERE id = $3`,
      [adminId, notes ?? null, taskId]
    );
  }

  static async generateDailyAnalytics(date: Date): Promise<any> {
    const startDate = new Date(date);
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date(date);
    endDate.setHours(23, 59, 59, 999);
    const dateStr = date.toISOString().split("T")[0];

    const [eventRes, visitorsRes, orderValRes, mktRes] = await Promise.all([
      pool.query(
        `SELECT event_type, COUNT(*) AS count FROM site_usage_log
         WHERE created_at >= $1 AND created_at <= $2 GROUP BY event_type`,
        [startDate, endDate]
      ),
      pool.query(
        `SELECT COUNT(DISTINCT session_id) AS count FROM site_usage_log
         WHERE created_at >= $1 AND created_at <= $2`,
        [startDate, endDate]
      ),
      pool.query(
        `SELECT COALESCE(SUM(budget), 0) AS total FROM orders
         WHERE created_at >= $1 AND created_at <= $2`,
        [startDate, endDate]
      ),
      pool.query(
        `SELECT COALESCE(SUM(total_amount), 0) AS total, COUNT(*) AS count
         FROM marketplace_transactions
         WHERE created_at >= $1 AND created_at <= $2 AND status = 'completed'`,
        [startDate, endDate]
      ),
    ]);

    const eventMap: Record<string, number> = {};
    for (const row of eventRes.rows) {
      eventMap[row.event_type] = parseInt(row.count);
    }

    const analyticsData = {
      date: dateStr,
      period: "daily",
      new_user_registrations: eventMap["user_registered"] ?? 0,
      new_builder_registrations: eventMap["builder_registered"] ?? 0,
      active_users: eventMap["user_activity"] ?? 0,
      active_builders: eventMap["builder_activity"] ?? 0,
      orders_created: eventMap["order_created"] ?? 0,
      orders_completed: eventMap["order_completed"] ?? 0,
      orders_cancelled: eventMap["order_cancelled"] ?? 0,
      total_order_value: orderValRes.rows[0]?.total ?? "0",
      builders_verified: eventMap["builder_verified"] ?? 0,
      builder_applications: eventMap["builder_application"] ?? 0,
      marketplace_listings: eventMap["marketplace_listing_created"] ?? 0,
      marketplace_sales: parseInt(mktRes.rows[0]?.count ?? "0"),
      marketplace_sales_value: mktRes.rows[0]?.total ?? "0",
      page_views: eventMap["page_view"] ?? 0,
      unique_visitors: parseInt(visitorsRes.rows[0]?.count ?? "0"),
    };

    const { rows: existing } = await pool.query(
      `SELECT id FROM usage_analytics WHERE date = $1 AND period = 'daily'`,
      [dateStr]
    );

    if (existing.length > 0) {
      const { rows } = await pool.query(
        `UPDATE usage_analytics SET
           new_user_registrations = $1, new_builder_registrations = $2, active_users = $3,
           active_builders = $4, orders_created = $5, orders_completed = $6, orders_cancelled = $7,
           total_order_value = $8, builders_verified = $9, builder_applications = $10,
           marketplace_listings = $11, marketplace_sales = $12, marketplace_sales_value = $13,
           page_views = $14, unique_visitors = $15
         WHERE id = $16 RETURNING *`,
        [
          analyticsData.new_user_registrations, analyticsData.new_builder_registrations,
          analyticsData.active_users, analyticsData.active_builders,
          analyticsData.orders_created, analyticsData.orders_completed, analyticsData.orders_cancelled,
          analyticsData.total_order_value, analyticsData.builders_verified, analyticsData.builder_applications,
          analyticsData.marketplace_listings, analyticsData.marketplace_sales, analyticsData.marketplace_sales_value,
          analyticsData.page_views, analyticsData.unique_visitors, existing[0].id,
        ]
      );
      return rows[0];
    } else {
      const { rows } = await pool.query(
        `INSERT INTO usage_analytics (date, period, new_user_registrations, new_builder_registrations, active_users,
           active_builders, orders_created, orders_completed, orders_cancelled, total_order_value,
           builders_verified, builder_applications, marketplace_listings, marketplace_sales,
           marketplace_sales_value, page_views, unique_visitors)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
         RETURNING *`,
        [
          dateStr, analyticsData.period,
          analyticsData.new_user_registrations, analyticsData.new_builder_registrations,
          analyticsData.active_users, analyticsData.active_builders,
          analyticsData.orders_created, analyticsData.orders_completed, analyticsData.orders_cancelled,
          analyticsData.total_order_value, analyticsData.builders_verified, analyticsData.builder_applications,
          analyticsData.marketplace_listings, analyticsData.marketplace_sales, analyticsData.marketplace_sales_value,
          analyticsData.page_views, analyticsData.unique_visitors,
        ]
      );
      return rows[0];
    }
  }
}
