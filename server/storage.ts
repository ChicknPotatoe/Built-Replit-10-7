import {
  users,
  builders,
  orders,
  portfolioItems,
  messages,
  orderUpdates,
  reviews,
  type User,
  type UpsertUser,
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
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, asc, sql, like, or } from "drizzle-orm";

export interface IStorage {
  // User operations - mandatory for Replit Auth
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Builder operations
  getBuilders(zipCode?: string, radius?: number, maturity?: string): Promise<Builder[]>;
  getBuilder(id: number): Promise<Builder | undefined>;
  getBuilderByUserId(userId: string): Promise<Builder | undefined>;
  createBuilder(builder: InsertBuilder): Promise<Builder>;
  updateBuilder(id: number, builder: Partial<InsertBuilder>): Promise<Builder>;
  
  // Portfolio operations
  getPortfolioItems(builderId: number): Promise<PortfolioItem[]>;
  createPortfolioItem(item: InsertPortfolioItem): Promise<PortfolioItem>;
  deletePortfolioItem(id: number): Promise<void>;
  
  // Order operations
  getOrders(userId: string): Promise<Order[]>;
  getOrder(id: string): Promise<Order | undefined>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrder(id: string, order: Partial<InsertOrder>): Promise<Order>;
  getOrdersForBuilder(builderId: number): Promise<Order[]>;
  
  // Message operations
  getMessages(orderId: string): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;
  markMessagesAsRead(orderId: string, userId: string): Promise<void>;
  
  // Order update operations
  getOrderUpdates(orderId: string): Promise<OrderUpdate[]>;
  createOrderUpdate(update: InsertOrderUpdate): Promise<OrderUpdate>;
  
  // Review operations
  getReviews(builderId: number): Promise<Review[]>;
  createReview(review: InsertReview): Promise<Review>;
  
  // Search operations
  searchBuilders(query: string, location?: string, maturity?: string): Promise<Builder[]>;
  
  // Profile claiming operations
  getAvailableProfiles(): Promise<Builder[]>;
  claimBuilderProfile(builderId: number, userId: string): Promise<Builder | null>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Builder operations
  async getBuilders(zipCode?: string, radius?: number, maturity?: string): Promise<Builder[]> {
    let query = db.select().from(builders).where(eq(builders.isActive, true));
    
    if (zipCode) {
      query = query.where(eq(builders.zipCode, zipCode));
    }
    
    if (maturity) {
      query = query.where(eq(builders.maturity, maturity));
    }
    
    return await query.orderBy(desc(builders.rating));
  }

  async getBuilder(id: number): Promise<Builder | undefined> {
    const [builder] = await db.select().from(builders).where(eq(builders.id, id));
    return builder;
  }

  async getBuilderByUserId(userId: string): Promise<Builder | undefined> {
    const [builder] = await db.select().from(builders).where(eq(builders.userId, userId));
    return builder;
  }

  async createBuilder(builder: InsertBuilder): Promise<Builder> {
    const [newBuilder] = await db.insert(builders).values(builder).returning();
    return newBuilder;
  }

  async updateBuilder(id: number, builder: Partial<InsertBuilder>): Promise<Builder> {
    const [updatedBuilder] = await db
      .update(builders)
      .set({ ...builder, updatedAt: new Date() })
      .where(eq(builders.id, id))
      .returning();
    return updatedBuilder;
  }

  // Portfolio operations
  async getPortfolioItems(builderId: number): Promise<PortfolioItem[]> {
    return await db
      .select()
      .from(portfolioItems)
      .where(eq(portfolioItems.builderId, builderId))
      .orderBy(desc(portfolioItems.createdAt));
  }

  async createPortfolioItem(item: InsertPortfolioItem): Promise<PortfolioItem> {
    const [newItem] = await db.insert(portfolioItems).values(item).returning();
    return newItem;
  }

  async deletePortfolioItem(id: number): Promise<void> {
    await db.delete(portfolioItems).where(eq(portfolioItems.id, id));
  }

  // Order operations
  async getOrders(userId: string): Promise<Order[]> {
    return await db
      .select()
      .from(orders)
      .where(eq(orders.buyerId, userId))
      .orderBy(desc(orders.createdAt));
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
    const [updatedOrder] = await db
      .update(orders)
      .set({ ...order, updatedAt: new Date() })
      .where(eq(orders.id, id))
      .returning();
    return updatedOrder;
  }

  async getOrdersForBuilder(builderId: number): Promise<Order[]> {
    return await db
      .select()
      .from(orders)
      .where(eq(orders.builderId, builderId))
      .orderBy(desc(orders.createdAt));
  }

  // Message operations
  async getMessages(orderId: string): Promise<Message[]> {
    return await db
      .select()
      .from(messages)
      .where(eq(messages.orderId, orderId))
      .orderBy(asc(messages.createdAt));
  }

  async createMessage(message: InsertMessage): Promise<Message> {
    const [newMessage] = await db.insert(messages).values(message).returning();
    return newMessage;
  }

  async markMessagesAsRead(orderId: string, userId: string): Promise<void> {
    await db
      .update(messages)
      .set({ isRead: true })
      .where(
        and(
          eq(messages.orderId, orderId),
          eq(messages.receiverId, userId)
        )
      );
  }

  // Order update operations
  async getOrderUpdates(orderId: string): Promise<OrderUpdate[]> {
    return await db
      .select()
      .from(orderUpdates)
      .where(eq(orderUpdates.orderId, orderId))
      .orderBy(desc(orderUpdates.createdAt));
  }

  async createOrderUpdate(update: InsertOrderUpdate): Promise<OrderUpdate> {
    const [newUpdate] = await db.insert(orderUpdates).values(update).returning();
    return newUpdate;
  }

  // Review operations
  async getReviews(builderId: number): Promise<Review[]> {
    return await db
      .select()
      .from(reviews)
      .where(eq(reviews.builderId, builderId))
      .orderBy(desc(reviews.createdAt));
  }

  async createReview(review: InsertReview): Promise<Review> {
    const [newReview] = await db.insert(reviews).values(review).returning();
    
    // Update builder's rating
    const avgRating = await db
      .select({ avg: sql`AVG(${reviews.rating})` })
      .from(reviews)
      .where(eq(reviews.builderId, review.builderId));
    
    const reviewCount = await db
      .select({ count: sql`COUNT(*)` })
      .from(reviews)
      .where(eq(reviews.builderId, review.builderId));
    
    await db
      .update(builders)
      .set({
        rating: avgRating[0].avg as string,
        reviewCount: reviewCount[0].count as number,
      })
      .where(eq(builders.id, review.builderId));
    
    return newReview;
  }

  // Search operations
  async searchBuilders(query: string, location?: string, maturity?: string): Promise<Builder[]> {
    let searchQuery = db
      .select()
      .from(builders)
      .where(
        and(
          eq(builders.isActive, true),
          or(
            like(builders.businessName, `%${query}%`),
            sql`${builders.specialties} && ARRAY[${query}]`
          )
        )
      );

    if (location) {
      searchQuery = searchQuery.where(like(builders.location, `%${location}%`));
    }

    if (maturity) {
      searchQuery = searchQuery.where(eq(builders.maturity, maturity));
    }

    return await searchQuery.orderBy(desc(builders.rating));
  }

  // Profile claiming operations
  async getAvailableProfiles(): Promise<Builder[]> {
    const profiles = await db.select().from(builders).where(eq(builders.status, "identified"));
    return profiles;
  }

  async claimBuilderProfile(builderId: number, userId: string): Promise<Builder | null> {
    try {
      // First check if profile is available
      const [existingProfile] = await db.select().from(builders).where(
        and(eq(builders.id, builderId), eq(builders.status, "identified"))
      );
      
      if (!existingProfile) {
        return null;
      }
      
      // Update builder profile to claimed status
      const [updatedProfile] = await db
        .update(builders)
        .set({
          userId,
          status: "verified",
          verified: true,
          claimedAt: new Date(),
          updatedAt: new Date()
        })
        .where(eq(builders.id, builderId))
        .returning();
      
      return updatedProfile;
    } catch (error) {
      console.error("Error claiming profile:", error);
      return null;
    }
  }
}

export const storage = new DatabaseStorage();
