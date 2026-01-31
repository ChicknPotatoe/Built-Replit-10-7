import {
  users,
  builders,
  orders,
  portfolioItems,
  messages,
  orderUpdates,
  reviews,
  builderApplications,
  marketplaceListings,
  marketplaceInquiries,
  marketplaceTransactions,
  adminTasks,
  designPlans,
  designPlanSteps,
  makerspaces,
  builderMakerspaces,
  adminAccounts,
  adminSessions,
  adminActivityLog,
  builderNotifications,
  applicationPortfolio,
  applicationReferrals,
  builtHubs,
  designAnalyses,
  alternativeOptions,
  tradeoffAnalyses,
  type User,
  type Builder,
  type InsertBuilder,
  type Order,
  type InsertOrder,
  type PortfolioItem,
  type InsertPortfolioItem,
  type Message,
  type InsertMessage,
  type OrderUpdate,
  type InsertOrderUpdate,
  type Review,
  type InsertReview,
  type BuilderApplication,
  type InsertBuilderApplication,
  type MarketplaceListing,
  type InsertMarketplaceListing,
  type MarketplaceInquiry,
  type InsertMarketplaceInquiry,
  type MarketplaceTransaction,
  type InsertMarketplaceTransaction,
  type AdminTask,
  type InsertAdminTask,
  type DesignPlan,
  type InsertDesignPlan,
  type DesignPlanStep,
  type Makerspace,
  type BuilderMakerspace,
  type AdminAccount,
  type BuilderNotification,
  type InsertBuilderNotification,
  type ApplicationPortfolio,
  type InsertApplicationPortfolio,
  type ApplicationReferral,
  type InsertApplicationReferral,
  type BuiltHub,
  type DesignAnalysis,
  type AlternativeOption,
  type TradeoffAnalysis,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, asc, sql, like, or, inArray, ne } from "drizzle-orm";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<User>;
  updateUser(id: number, user: Partial<User>): Promise<User>;
  getBuilders(zipCode?: string, radius?: number, maturity?: string): Promise<Builder[]>;
  getBuilder(id: number): Promise<Builder | undefined>;
  getBuilderByUserId(userId: string): Promise<Builder | undefined>;
  createBuilder(builder: InsertBuilder): Promise<Builder>;
  updateBuilder(id: number, builder: Partial<InsertBuilder>): Promise<Builder>;
  getPortfolioItems(builderId: number): Promise<PortfolioItem[]>;
  createPortfolioItem(item: InsertPortfolioItem): Promise<PortfolioItem>;
  deletePortfolioItem(id: number): Promise<void>;
  getOrders(userId: string): Promise<Order[]>;
  getOrder(id: string): Promise<Order | undefined>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrder(id: string, order: Partial<InsertOrder>): Promise<Order>;
  getOrdersForBuilder(builderId: number): Promise<Order[]>;
  getMessages(orderId: string): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;
  markMessagesAsRead(orderId: string, userId: string): Promise<void>;
  getOrderUpdates(orderId: string): Promise<OrderUpdate[]>;
  createOrderUpdate(update: InsertOrderUpdate): Promise<OrderUpdate>;
  getReviews(builderId: number): Promise<Review[]>;
  createReview(review: InsertReview): Promise<Review>;
  getAdminStats(): Promise<any>;
  getUsers(): Promise<User[]>;
  getUserByAuth0Id(auth0Id: string): Promise<User | undefined>;
  getAdminTasks(): Promise<AdminTask[]>;
  createAdminTask(task: InsertAdminTask): Promise<AdminTask>;
  getUnreadMessageCount(userId: string): Promise<number>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }
  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }
  async createUser(userData: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<User> {
    const [user] = await db.insert(users).values({ ...userData, createdAt: new Date(), updatedAt: new Date() }).returning();
    return user;
  }
  async updateUser(id: number, updates: Partial<User>): Promise<User> {
    const [user] = await db.update(users).set({ ...updates, updatedAt: new Date() }).where(eq(users.id, id)).returning();
    return user;
  }
  async getBuilders(zipCode?: string, radius?: number, maturity?: string): Promise<Builder[]> {
    let query = db.select().from(builders).where(eq(builders.isActive, true));
    return await query.orderBy(desc(builders.rating));
  }
  async getBuilder(id: number): Promise<Builder | undefined> {
    const [builder] = await db.select().from(builders).where(eq(builders.id, id));
    return builder;
  }
  async getBuilderByUserId(userId: string): Promise<Builder | undefined> {
    const [builder] = await db.select().from(builders).where(eq(builders.userId, Number(userId)));
    return builder;
  }
  async createBuilder(builder: InsertBuilder): Promise<Builder> {
    const [newBuilder] = await db.insert(builders).values(builder).returning();
    return newBuilder;
  }
  async updateBuilder(id: number, builder: Partial<InsertBuilder>): Promise<Builder> {
    const [updatedBuilder] = await db.update(builders).set({ ...builder, updatedAt: new Date() }).where(eq(builders.id, id)).returning();
    return updatedBuilder;
  }
  async getPortfolioItems(builderId: number): Promise<PortfolioItem[]> {
    return await db.select().from(portfolioItems).where(eq(portfolioItems.builderId, builderId)).orderBy(desc(portfolioItems.createdAt));
  }
  async createPortfolioItem(item: InsertPortfolioItem): Promise<PortfolioItem> {
    const [newItem] = await db.insert(portfolioItems).values(item).returning();
    return newItem;
  }
  async deletePortfolioItem(id: number): Promise<void> {
    await db.delete(portfolioItems).where(eq(portfolioItems.id, id));
  }
  async getOrders(userId: string): Promise<Order[]> {
    return await db.select().from(orders).where(eq(orders.buyerId, Number(userId))).orderBy(desc(orders.createdAt));
  }
  async getOrder(id: string): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order;
  }
  async createOrder(order: InsertOrder): Promise<Order> {
    const [newOrder] = await db.insert(orders).values(order).returning();
    return newOrder;
  }
  async updateOrder(id: string, order: Partial<InsertOrder>): Promise<Order> {
    const [updatedOrder] = await db.update(orders).set({ ...order, updatedAt: new Date() }).where(eq(orders.id, id)).returning();
    return updatedOrder;
  }
  async getOrdersForBuilder(builderId: number): Promise<Order[]> {
    return await db.select().from(orders).where(eq(orders.builderId, builderId)).orderBy(desc(orders.createdAt));
  }
  async getMessages(orderId: string): Promise<Message[]> {
    return await db.select().from(messages).where(eq(messages.orderId, orderId)).orderBy(asc(messages.createdAt));
  }
  async createMessage(message: InsertMessage): Promise<Message> {
    const [newMessage] = await db.insert(messages).values(message).returning();
    return newMessage;
  }
  async markMessagesAsRead(orderId: string, userId: string): Promise<void> {
    await db.update(messages).set({ isRead: true }).where(and(eq(messages.orderId, orderId), ne(messages.senderId, Number(userId))));
  }
  async getOrderUpdates(orderId: string): Promise<OrderUpdate[]> {
    return await db.select().from(orderUpdates).where(eq(orderUpdates.orderId, orderId)).orderBy(desc(orderUpdates.createdAt));
  }
  async createOrderUpdate(update: InsertOrderUpdate): Promise<OrderUpdate> {
    const [newUpdate] = await db.insert(orderUpdates).values(update).returning();
    return newUpdate;
  }
  async getReviews(builderId: number): Promise<Review[]> {
    return await db.select().from(reviews).where(eq(reviews.builderId, builderId)).orderBy(desc(reviews.createdAt));
  }
  async createReview(review: InsertReview): Promise<Review> {
    const [newReview] = await db.insert(reviews).values(review).returning();
    return newReview;
  }
  async getUnreadMessageCount(userId: string): Promise<number> {
    const [result] = await db.select({ count: sql`count(*)` }).from(messages).where(and(eq(messages.isRead, false), ne(messages.senderId, Number(userId))));
    return Number(result.count);
  }
  async getAdminStats(): Promise<any> {
    const [userCount] = await db.select({ count: sql`count(*)` }).from(users);
    const [orderCount] = await db.select({ count: sql`count(*)` }).from(orders);
    return { userCount: Number(userCount.count), orderCount: Number(orderCount.count) };
  }
  async getUsers(): Promise<User[]> { return await db.select().from(users); }
  async getUserByAuth0Id(auth0Id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.auth0Id, auth0Id));
    return user;
  }
  async getAdminTasks(): Promise<AdminTask[]> { return await db.select().from(adminTasks).orderBy(desc(adminTasks.createdAt)); }
  async createAdminTask(task: InsertAdminTask): Promise<AdminTask> {
    const [newTask] = await db.insert(adminTasks).values(task).returning();
    return newTask;
  }
  async getFeatureFlags(): Promise<string[]> {
    return [];
  }

  async getLegacyOrders(): Promise<any[]> {
    return await db.select().from(orders);
  }

  async getLegacyOrder(id: string): Promise<any | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order;
  }
}

export const storage = new DatabaseStorage();
