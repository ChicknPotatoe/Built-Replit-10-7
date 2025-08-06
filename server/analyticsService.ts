import { db } from "./db";
import { 
  siteUsageLog, 
  adminTasks, 
  usageAnalytics,
  users,
  builders,
  orders,
  marketplaceListings,
  marketplaceTransactions,
  type SiteUsageLog,
  type AdminTask,
  type UsageAnalytics
} from "@shared/schema";
import { eq, gte, lte, desc, sql, count, sum, and } from "drizzle-orm";
import { Request } from "express";

export class AnalyticsService {
  // Track site usage events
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
      await db.insert(siteUsageLog).values({
        eventType,
        userId: data.userId,
        builderId: data.builderId,
        orderId: data.orderId,
        sessionId: data.sessionId,
        metadata: data.metadata,
        ipAddress: data.ipAddress,
        userAgent: data.userAgent,
      });
    } catch (error) {
      console.error("Failed to log event:", error);
    }
  }

  // Helper to log events from request context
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
      ipAddress: req.ip || req.headers['x-forwarded-for']?.toString() || 'unknown',
      userAgent: req.headers['user-agent'],
    });
  }

  // Create admin tasks for manual review
  static async createTask(
    taskType: string,
    title: string,
    description: string,
    data: {
      userId?: string;
      builderId?: number;
      orderId?: string;
      priority?: 'low' | 'medium' | 'high' | 'urgent';
      assignedTo?: number;
      createdBy?: number;
      dueDate?: Date;
      metadata?: any;
    }
  ): Promise<AdminTask> {
    const [task] = await db.insert(adminTasks).values({
      taskType,
      title,
      description,
      priority: data.priority || 'medium',
      userId: data.userId,
      builderId: data.builderId,
      orderId: data.orderId,
      assignedTo: data.assignedTo,
      createdBy: data.createdBy,
      dueDate: data.dueDate,
      metadata: data.metadata,
    }).returning();

    return task;
  }

  // Get basic site usage metrics for dashboard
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

    // Get event counts from usage log
    const eventCounts = await db
      .select({
        eventType: siteUsageLog.eventType,
        count: sql<number>`count(*)`.mapWith(Number),
      })
      .from(siteUsageLog)
      .where(gte(siteUsageLog.createdAt, since))
      .groupBy(siteUsageLog.eventType);

    // Get pending tasks
    const [pendingTasksResult] = await db
      .select({ count: sql<number>`count(*)`.mapWith(Number) })
      .from(adminTasks)
      .where(eq(adminTasks.status, 'pending'));

    // Get total counts from main tables
    const [totalUsers] = await db.select({ count: count() }).from(users);
    const [totalBuilders] = await db.select({ count: count() }).from(builders);
    const [totalOrders] = await db.select({ count: count() }).from(orders);
    const [completedOrders] = await db
      .select({ count: count() })
      .from(orders)
      .where(eq(orders.status, 'completed'));
    
    const [totalMarketplaceListings] = await db.select({ count: count() }).from(marketplaceListings);
    const [completedMarketplaceSales] = await db
      .select({ count: count() })
      .from(marketplaceTransactions)
      .where(eq(marketplaceTransactions.status, 'completed'));

    // Extract specific counts from events
    const getEventCount = (eventType: string): number => {
      const found = eventCounts.find(e => e.eventType === eventType);
      return found?.count || 0;
    };

    return {
      userRegistrations: getEventCount('user_registered'),
      builderRegistrations: getEventCount('builder_registered'),
      ordersCreated: getEventCount('order_created'),
      ordersCompleted: getEventCount('order_completed'),
      activeUsers: getEventCount('user_login'), // Approximate active users by logins
      pendingTasks: pendingTasksResult?.count || 0,
      marketplaceListings: totalMarketplaceListings.count,
      marketplaceSales: completedMarketplaceSales.count,
    };
  }

  // Get recent activity for admin dashboard
  static async getRecentActivity(limit: number = 50): Promise<SiteUsageLog[]> {
    return await db
      .select()
      .from(siteUsageLog)
      .orderBy(desc(siteUsageLog.createdAt))
      .limit(limit);
  }

  // Get pending admin tasks
  static async getPendingTasks(limit: number = 20): Promise<AdminTask[]> {
    return await db
      .select()
      .from(adminTasks)
      .where(eq(adminTasks.status, 'pending'))
      .orderBy(desc(adminTasks.createdAt))
      .limit(limit);
  }

  // Mark admin task as completed
  static async completeTask(taskId: number, adminId: number, notes?: string): Promise<void> {
    await db
      .update(adminTasks)
      .set({
        status: 'completed',
        completedBy: adminId,
        completedAt: new Date(),
        notes,
        updatedAt: new Date(),
      })
      .where(eq(adminTasks.id, taskId));
  }

  // Generate daily usage summary (run as cron job)
  static async generateDailyAnalytics(date: Date): Promise<UsageAnalytics> {
    const startDate = new Date(date);
    startDate.setHours(0, 0, 0, 0);
    
    const endDate = new Date(date);
    endDate.setHours(23, 59, 59, 999);

    // Get event counts for the day
    const eventCounts = await db
      .select({
        eventType: siteUsageLog.eventType,
        count: sql<number>`count(*)`.mapWith(Number),
      })
      .from(siteUsageLog)
      .where(
        and(
          gte(siteUsageLog.createdAt, startDate),
          lte(siteUsageLog.createdAt, endDate)
        )
      )
      .groupBy(siteUsageLog.eventType);

    const getEventCount = (eventType: string): number => {
      const found = eventCounts.find(e => e.eventType === eventType);
      return found?.count || 0;
    };

    // Calculate unique visitors (unique session IDs)
    const [uniqueVisitors] = await db
      .select({ count: sql<number>`count(distinct session_id)`.mapWith(Number) })
      .from(siteUsageLog)
      .where(
        and(
          gte(siteUsageLog.createdAt, startDate),
          lte(siteUsageLog.createdAt, endDate)
        )
      );

    // Get order values for the day
    const [orderValues] = await db
      .select({ 
        totalValue: sql<string>`coalesce(sum(budget), 0)`,
      })
      .from(orders)
      .where(
        and(
          gte(orders.createdAt, startDate),
          lte(orders.createdAt, endDate)
        )
      );

    // Get marketplace sales values
    const [marketplaceValues] = await db
      .select({ 
        totalValue: sql<string>`coalesce(sum(total_amount), 0)`,
        count: count(),
      })
      .from(marketplaceTransactions)
      .where(
        and(
          gte(marketplaceTransactions.createdAt, startDate),
          lte(marketplaceTransactions.createdAt, endDate),
          eq(marketplaceTransactions.status, 'completed')
        )
      );

    const analyticsData = {
      date: date.toISOString().split('T')[0], // YYYY-MM-DD format
      period: 'daily' as const,
      newUserRegistrations: getEventCount('user_registered'),
      newBuilderRegistrations: getEventCount('builder_registered'),
      activeUsers: getEventCount('user_activity'), // Count of users with any activity
      activeBuilders: getEventCount('builder_activity'),
      ordersCreated: getEventCount('order_created'),
      ordersCompleted: getEventCount('order_completed'),
      ordersCancelled: getEventCount('order_cancelled'),
      totalOrderValue: orderValues?.totalValue || '0.00',
      buildersVerified: getEventCount('builder_verified'),
      builderApplications: getEventCount('builder_application'),
      marketplaceListings: getEventCount('marketplace_listing_created'),
      marketplaceSales: marketplaceValues?.count || 0,
      marketplaceSalesValue: marketplaceValues?.totalValue || '0.00',
      pageViews: getEventCount('page_view'),
      uniqueVisitors: uniqueVisitors?.count || 0,
    };

    // Insert or update analytics record
    const [existingRecord] = await db
      .select()
      .from(usageAnalytics)
      .where(
        and(
          eq(usageAnalytics.date, analyticsData.date),
          eq(usageAnalytics.period, 'daily')
        )
      );

    if (existingRecord) {
      const [updated] = await db
        .update(usageAnalytics)
        .set(analyticsData)
        .where(eq(usageAnalytics.id, existingRecord.id))
        .returning();
      return updated;
    } else {
      const [created] = await db
        .insert(usageAnalytics)
        .values(analyticsData)
        .returning();
      return created;
    }
  }
}