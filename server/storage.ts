import {
  users,
  builders,
  orders,
  quotes,
  milestones,
  buyerNotifications,
  portfolioItems,
  messages,
  orderUpdates,
  reviews,
  builderApplications as verificationApplications,
  applicationPortfolio,
  applicationReferrals,
  furnitureRatings,
  builtHubs,
  designAnalyses,
  alternativeOptions,
  tradeoffAnalyses,
  marketplaceListings,
  marketplaceInquiries,
  marketplaceTransactions,
  marketplaceMessages,
  builderNotifications,
  builderIdVerification,
  pointsConfiguration,
  builderPoints,
  builderPointsSummary,
  pointsRewards,
  pointsRedemptions,
  builderVotes,
  builderVoteResponses,
  vestingSchedules,
  builderVestingAssignments,
  type User,
  type Builder,
  type InsertBuilder,
  type Order,
  type InsertOrder,
  type Quote,
  type InsertQuote,
  type Milestone,
  type InsertMilestone,
  type BuyerNotification,
  type InsertBuyerNotification,
  type PortfolioItem,
  type Message,
  type InsertMessage,
  type OrderUpdate,
  type InsertOrderUpdate,
  type Review,
  type InsertReview,
  type BuilderApplication,
  type InsertBuilderApplication,
  type ApplicationPortfolio,
  type InsertApplicationPortfolio,
  type ApplicationReferral,
  type InsertApplicationReferral,
  type BuiltHub,
  type DesignAnalysis,
  type AlternativeOption,
  type TradeoffAnalysis,
  type MarketplaceListing,
  type InsertMarketplaceListing,
  type MarketplaceInquiry,
  type InsertMarketplaceInquiry,
  type MarketplaceTransaction,
  type InsertMarketplaceTransaction,
  type MarketplaceMessage,
  type BuilderNotification,
  type InsertBuilderNotification,
  type BuilderIdVerification,
  type PointsConfiguration,
  type BuilderPoints,
  type BuilderPointsSummary,
  type PointsRewards,
  type PointsRedemptions,
  type BuilderVotes,
  type BuilderVoteResponses,
  type VestingSchedule,
  type InsertVestingSchedule,
  type BuilderVestingAssignment,
  type InsertBuilderVestingAssignment,
  type FeatureFlag,
  featureFlags,
  // Supplier system imports
  suppliers,
  materialCategories,
  materials,
  supplierInventory,
  builderMaterials,
  orderMaterials,
  materialOrders,
  materialOrderItems,
  type Supplier,
  type InsertSupplier,
  type MaterialCategory,
  type InsertMaterialCategory,
  type Material,
  type InsertMaterial,
  type SupplierInventory,
  type InsertSupplierInventory,
  type BuilderMaterial,
  type InsertBuilderMaterial,
  type OrderMaterial,
  type InsertOrderMaterial,
  type MaterialOrder,
  type InsertMaterialOrder,
  type MaterialOrderItem,
  type InsertMaterialOrderItem,
  // Makerspace verification imports
  makerspaceVerifications,
  type MakerspaceVerification,
  type InsertMakerspaceVerification,
  // Admin system imports
  adminTasks,
  type AdminTask,
  type InsertAdminTask,
  adminAccounts,
  adminSessions,
  adminActivityLog,
  type AdminAccount,
  type InsertAdminAccount,
  type AdminActivityLog,
  type InsertAdminActivityLog,
  siteUsageLog,
  type SiteUsageLog,
  type InsertSiteUsageLog,
  usageAnalytics,
  type UsageAnalytics,
  type InsertUsageAnalytics,
  reviews,
  builderJournal,
  type Review,
  type InsertReview,
  type BuilderJournal,
  type InsertBuilderJournal,
} from "@shared/schema";
import { db } from "./db";
import { eq, or, and, desc, sql, asc, ne } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { pool } from "./db";

const PostgresSessionStore = connectPg(session);

export class DatabaseStorage {
  sessionStore: session.Store;

  constructor() {
    this.sessionStore = new PostgresSessionStore({
      pool,
      createTableIfMissing: true,
    });
  }

  // User methods
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByAuth0Id(auth0Id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.auth0Id, auth0Id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(insertUser: any): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: number, update: Partial<User>): Promise<User> {
    const [user] = await db.update(users).set(update).where(eq(users.id, id)).returning();
    return user;
  }

  // Builder methods
  async getBuilder(id: number): Promise<Builder | undefined> {
    const [builder] = await db.select().from(builders).where(eq(builders.id, id));
    return builder;
  }

  async getBuilders(): Promise<Builder[]> {
    return await db.select().from(builders).where(eq(builders.isDisabled, false));
  }

  async getBuilderByUserId(userId: number): Promise<Builder | undefined> {
    const [builder] = await db.select().from(builders).where(eq(builders.userId, userId));
    return builder;
  }

  async listBuilders(): Promise<Builder[]> {
    return await db.select().from(builders).where(eq(builders.isActive, true));
  }

  async getAllBuilders(): Promise<Builder[]> {
    return await db.select().from(builders);
  }

  async createBuilder(insertBuilder: InsertBuilder): Promise<Builder> {
    const [builder] = await db.insert(builders).values(insertBuilder).returning();
    return builder;
  }

  async updateBuilder(id: number, update: Partial<Builder>): Promise<Builder> {
    const [builder] = await db.update(builders).set(update).where(eq(builders.id, id)).returning();
    return builder;
  }

  // Feature flag methods
  async getFeatureFlags(): Promise<FeatureFlag[]> {
    return await db.select().from(featureFlags);
  }

  async updateFeatureFlag(id: number, enabled: boolean): Promise<FeatureFlag> {
    const [flag] = await db.update(featureFlags).set({ enabled, updatedAt: new Date() }).where(eq(featureFlags.id, id)).returning();
    return flag;
  }

  // Order methods
  async getOrder(id: string): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order;
  }

  async getOrders(): Promise<Order[]> {
    return await db.select().from(orders).orderBy(desc(orders.createdAt));
  }

  async listOrdersByBuyer(buyerId: number): Promise<Order[]> {
    return await db.select().from(orders).where(eq(orders.buyerId, buyerId)).orderBy(desc(orders.createdAt));
  }

  async listOrdersByBuilder(builderId: number): Promise<Order[]> {
    return await db.select().from(orders).where(eq(orders.builderId, builderId)).orderBy(desc(orders.createdAt));
  }

  async createOrder(insertOrder: InsertOrder): Promise<Order> {
    const [order] = await db.insert(orders).values(insertOrder).returning();
    return order;
  }

  async updateOrder(id: string, update: Partial<Order>): Promise<Order> {
    const [order] = await db.update(orders).set({ ...update, updatedAt: new Date() }).where(eq(orders.id, id)).returning();
    return order;
  }

  async updateOrderStatus(id: string, status: string): Promise<Order> {
    const [order] = await db.update(orders).set({ status, updatedAt: new Date() }).where(eq(orders.id, id)).returning();
    return order;
  }

  // Portfolio methods
  async getPortfolioItem(id: number): Promise<PortfolioItem | undefined> {
    const [item] = await db.select().from(portfolioItems).where(eq(portfolioItems.id, id));
    return item;
  }

  async getPortfolioItems(): Promise<PortfolioItem[]> {
    return await db.select().from(portfolioItems);
  }

  async getAllPortfolioItems(): Promise<PortfolioItem[]> {
    return await db.select().from(portfolioItems);
  }

  async listPortfolioByBuilder(builderId: number): Promise<PortfolioItem[]> {
    return await db.select().from(portfolioItems).where(eq(portfolioItems.builderId, builderId));
  }

  // Message methods
  async getMessagesByOrderId(orderId: string): Promise<Message[]> {
    return await db.select().from(messages).where(eq(messages.orderId, orderId)).orderBy(asc(messages.createdAt));
  }

  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const [message] = await db.insert(messages).values(insertMessage).returning();
    return message;
  }

  // Builder Notification methods
  async getBuilderNotifications(builderId: number): Promise<BuilderNotification[]> {
    return await db.select().from(builderNotifications).where(eq(builderNotifications.builderId, builderId)).orderBy(desc(builderNotifications.createdAt));
  }

  async createBuilderNotification(notification: InsertBuilderNotification): Promise<BuilderNotification> {
    const [notif] = await db.insert(builderNotifications).values(notification).returning();
    return notif;
  }

  async markNotificationRead(id: number): Promise<void> {
    await db.update(builderNotifications).set({ isRead: true }).where(eq(builderNotifications.id, id));
  }

  // Marketplace listing methods
  async getMarketplaceListings(zipCode?: string, radius?: number, category?: string): Promise<MarketplaceListing[]> {
    const conditions: any[] = [ne(marketplaceListings.status, 'removed')];
    if (category && category !== 'all') {
      conditions.push(eq(marketplaceListings.category, category));
    }
    return await db.select().from(marketplaceListings)
      .where(conditions.length === 1 ? conditions[0] : and(...conditions))
      .orderBy(desc(marketplaceListings.createdAt));
  }

  async getMarketplaceListing(id: number): Promise<MarketplaceListing | undefined> {
    const [listing] = await db.select().from(marketplaceListings).where(eq(marketplaceListings.id, id));
    return listing;
  }

  async getMarketplaceListingsByUser(userId: string): Promise<MarketplaceListing[]> {
    return await db.select().from(marketplaceListings).where(eq(marketplaceListings.sellerId, userId)).orderBy(desc(marketplaceListings.createdAt));
  }

  async createMarketplaceListing(data: InsertMarketplaceListing): Promise<MarketplaceListing> {
    const [listing] = await db.insert(marketplaceListings).values(data).returning();
    return listing;
  }

  async updateMarketplaceListing(id: number, data: Partial<MarketplaceListing>): Promise<MarketplaceListing> {
    const [listing] = await db.update(marketplaceListings).set(data).where(eq(marketplaceListings.id, id)).returning();
    return listing;
  }

  async deleteMarketplaceListing(id: number): Promise<void> {
    await db.delete(marketplaceListings).where(eq(marketplaceListings.id, id));
  }

  // Quote methods
  async createQuote(data: InsertQuote): Promise<Quote> {
    const [quote] = await db.insert(quotes).values(data).returning();
    return quote;
  }

  async getQuotesByOrder(orderId: string): Promise<Quote[]> {
    return await db.select().from(quotes).where(eq(quotes.orderId, orderId)).orderBy(desc(quotes.createdAt));
  }

  async getQuotesForOrder(orderId: string): Promise<Quote[]> {
    return await db.select().from(quotes).where(eq(quotes.orderId, orderId));
  }

  async getActiveQuoteForOrder(orderId: string): Promise<Quote | undefined> {
    const [quote] = await db.select().from(quotes)
      .where(and(eq(quotes.orderId, orderId), eq(quotes.status, 'pending')))
      .orderBy(desc(quotes.createdAt));
    return quote;
  }

  async updateQuote(id: number, data: Partial<Quote>): Promise<Quote> {
    const [quote] = await db.update(quotes).set({ ...data, updatedAt: new Date() }).where(eq(quotes.id, id)).returning();
    return quote;
  }

  // Milestone methods
  async createMilestone(data: InsertMilestone): Promise<Milestone> {
    const [milestone] = await db.insert(milestones).values(data).returning();
    return milestone;
  }

  async getMilestonesByOrder(orderId: string): Promise<Milestone[]> {
    return await db.select().from(milestones).where(eq(milestones.orderId, orderId)).orderBy(asc(milestones.createdAt));
  }

  // Buyer notification methods
  async createBuyerNotification(data: InsertBuyerNotification): Promise<BuyerNotification> {
    const [notif] = await db.insert(buyerNotifications).values(data).returning();
    return notif;
  }

  async getBuyerNotifications(userId: string): Promise<BuyerNotification[]> {
    return await db.select().from(buyerNotifications)
      .where(eq(buyerNotifications.userId, userId as any))
      .orderBy(desc(buyerNotifications.createdAt));
  }

  async markBuyerNotificationRead(id: number): Promise<void> {
    await db.update(buyerNotifications).set({ isRead: true }).where(eq(buyerNotifications.id, id));
  }

  async markAllBuyerNotificationsRead(userId: string): Promise<void> {
    await db.update(buyerNotifications).set({ isRead: true }).where(eq(buyerNotifications.userId, userId as any));
  }

  // Admin: export all commissions with parameters + price + production_minutes
  async exportCommissions(): Promise<Order[]> {
    return await db.select().from(orders).orderBy(desc(orders.createdAt));
  }

  // Admin: all orders for dashboard list
  async getAllOrders(): Promise<Order[]> {
    return await db.select().from(orders).orderBy(desc(orders.createdAt));
  }

  // Review methods (3-question trust model)
  async createReview(data: InsertReview): Promise<Review> {
    const [review] = await db.insert(reviews).values(data).returning();
    return review;
  }

  async getReviews(builderId: number): Promise<any[]> {
    const rows = await db
      .select({ review: reviews, buyer: users })
      .from(reviews)
      .leftJoin(users, eq(reviews.buyerId, users.id))
      .where(eq(reviews.builderId, builderId))
      .orderBy(desc(reviews.createdAt));
    return rows.map(r => ({ ...r.review, buyer: r.buyer }));
  }

  async getOrderReview(orderId: string): Promise<Review | null> {
    const [review] = await db.select().from(reviews).where(eq(reviews.orderId, orderId));
    return review ?? null;
  }

  // Builder journal methods
  async createJournalEntry(data: InsertBuilderJournal): Promise<BuilderJournal> {
    const [entry] = await db.insert(builderJournal).values(data).returning();
    return entry;
  }

  async getBuilderJournals(builderId: number): Promise<BuilderJournal[]> {
    return await db.select().from(builderJournal)
      .where(eq(builderJournal.builderId, builderId))
      .orderBy(desc(builderJournal.createdAt));
  }
}

export const storage = new DatabaseStorage();
