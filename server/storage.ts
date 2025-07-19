import {
  users,
  builders,
  orders,
  portfolioItems,
  messages,
  orderUpdates,
  reviews,
  builderApplications,
  furnitureRatings,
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
  type BuilderApplication,
  type InsertBuilderApplication,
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
  submitBuilderApplication(application: InsertBuilderApplication): Promise<BuilderApplication>;
  
  // Admin operations
  getPendingApplications(): Promise<BuilderApplication[]>;
  approveApplication(applicationId: number, adminId: string): Promise<BuilderApplication | null>;
  rejectApplication(applicationId: number, adminId: string, notes: string): Promise<BuilderApplication | null>;
  
  // Furniture rating operations
  createFurnitureRating(rating: any): Promise<any>;
  getFurnitureRatings(userId: string): Promise<any[]>;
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

  async updateUser(id: string, updates: Partial<UpsertUser>): Promise<User> {
    const [user] = await db
      .update(users)
      .set({
        ...updates,
        updatedAt: new Date(),
      })
      .where(eq(users.id, id))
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

  async getOrdersByUser(userId: string): Promise<Order[]> {
    const result = await db
      .select({
        id: orders.id,
        buyerId: orders.buyerId,
        builderId: orders.builderId,
        title: orders.title,
        description: orders.description,
        category: orders.category,
        budget: orders.budget,
        materials: orders.materials,
        dimensions: orders.dimensions,
        imageUrls: orders.imageUrls,
        status: orders.status,
        quotedPrice: orders.quotedPrice,
        finalPrice: orders.finalPrice,
        estimatedCompletion: orders.estimatedCompletion,
        actualCompletion: orders.actualCompletion,
        createdAt: orders.createdAt,
        updatedAt: orders.updatedAt,
        builder: {
          id: builders.id,
          businessName: builders.businessName,
          location: builders.location,
        }
      })
      .from(orders)
      .leftJoin(builders, eq(orders.builderId, builders.id))
      .where(eq(orders.buyerId, userId))
      .orderBy(desc(orders.createdAt));
    return result as any[];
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

  async submitBuilderApplication(application: InsertBuilderApplication): Promise<BuilderApplication> {
    // If it's a claim application, update the builder status to pending_claim
    if (application.builderId) {
      await db
        .update(builders)
        .set({ status: "pending_claim" })
        .where(eq(builders.id, application.builderId));
    }
    
    const [newApplication] = await db
      .insert(builderApplications)
      .values(application)
      .returning();
    
    return newApplication;
  }

  // Admin operations
  async getPendingApplications(): Promise<BuilderApplication[]> {
    const applications = await db
      .select({
        application: builderApplications,
        user: users,
        builder: builders,
      })
      .from(builderApplications)
      .leftJoin(users, eq(builderApplications.userId, users.id))
      .leftJoin(builders, eq(builderApplications.builderId, builders.id))
      .where(eq(builderApplications.status, "pending"))
      .orderBy(desc(builderApplications.createdAt));
    
    return applications.map(row => ({
      ...row.application,
      user: row.user,
      builder: row.builder,
    })) as any;
  }

  async approveApplication(applicationId: number, adminId: string): Promise<BuilderApplication | null> {
    try {
      const [application] = await db
        .select()
        .from(builderApplications)
        .where(eq(builderApplications.id, applicationId));
      
      if (!application || application.status !== "pending") {
        return null;
      }
      
      // Update application status
      const [updatedApp] = await db
        .update(builderApplications)
        .set({
          status: "approved",
          reviewedAt: new Date(),
          reviewedBy: adminId,
        })
        .where(eq(builderApplications.id, applicationId))
        .returning();
      
      if (application.applicationType === "claim" && application.builderId) {
        // Approve profile claim
        await db
          .update(builders)
          .set({
            userId: application.userId,
            status: "verified",
            verified: true,
            claimedAt: new Date(),
            updatedAt: new Date(),
          })
          .where(eq(builders.id, application.builderId));
      } else if (application.applicationType === "new") {
        // Create new builder profile
        await db
          .insert(builders)
          .values({
            userId: application.userId,
            businessName: application.businessName,
            bio: "Professional furniture maker", // Default bio
            specialties: ["Custom Furniture"], // Default specialties
            location: application.businessAddress,
            zipCode: "00000", // Will be updated by builder
            hourlyRate: "75.00", // Default rate
            maturity: "Professional",
            verified: true,
            status: "verified",
            claimedAt: new Date(),
            instagramUrl: application.instagramHandle,
          });
      }
      
      return updatedApp;
    } catch (error) {
      console.error("Error approving application:", error);
      return null;
    }
  }

  async rejectApplication(applicationId: number, adminId: string, notes: string): Promise<BuilderApplication | null> {
    try {
      const [application] = await db
        .select()
        .from(builderApplications)
        .where(eq(builderApplications.id, applicationId));
      
      if (!application || application.status !== "pending") {
        return null;
      }
      
      // Update application status
      const [updatedApp] = await db
        .update(builderApplications)
        .set({
          status: "rejected",
          adminNotes: notes,
          reviewedAt: new Date(),
          reviewedBy: adminId,
        })
        .where(eq(builderApplications.id, applicationId))
        .returning();
      
      // If it was a claim application, reset builder status
      if (application.applicationType === "claim" && application.builderId) {
        await db
          .update(builders)
          .set({ status: "identified" })
          .where(eq(builders.id, application.builderId));
      }
      
      return updatedApp;
    } catch (error) {
      console.error("Error rejecting application:", error);
      return null;
    }
  }

  // Furniture rating operations
  async createFurnitureRating(rating: any): Promise<any> {
    // First check if the user has already rated this furniture
    const existingRating = await db
      .select()
      .from(furnitureRatings)
      .where(
        and(
          eq(furnitureRatings.userId, rating.userId),
          eq(furnitureRatings.furnitureId, rating.furnitureId)
        )
      );

    if (existingRating.length > 0) {
      // Update existing rating
      const [updated] = await db
        .update(furnitureRatings)
        .set({
          rating: rating.rating,
          furnitureData: rating.furnitureData,
        })
        .where(eq(furnitureRatings.id, existingRating[0].id))
        .returning();
      return updated;
    } else {
      // Create new rating
      const [newRating] = await db
        .insert(furnitureRatings)
        .values(rating)
        .returning();
      return newRating;
    }
  }

  async getFurnitureRatings(userId: string): Promise<any[]> {
    const ratings = await db
      .select()
      .from(furnitureRatings)
      .where(eq(furnitureRatings.userId, userId))
      .orderBy(desc(furnitureRatings.createdAt));
    return ratings;
  }

  // Review operations
  async createReview(reviewData: any): Promise<any> {
    // First get the order to find the builder
    const [order] = await db.select().from(orders).where(eq(orders.id, reviewData.orderId));
    if (!order || !order.builderId) {
      throw new Error('Order not found or no builder assigned');
    }

    const [review] = await db
      .insert(reviews)
      .values({
        orderId: reviewData.orderId,
        builderId: order.builderId,
        buyerId: reviewData.buyerId,
        rating: reviewData.rating,
        comment: reviewData.comment
      })
      .returning();

    // Update builder's average rating
    await this.updateBuilderRating(order.builderId);
    
    return review;
  }

  async getReviewsForBuilder(builderId: number): Promise<any[]> {
    const result = await db
      .select({
        id: reviews.id,
        rating: reviews.rating,
        comment: reviews.comment,
        createdAt: reviews.createdAt,
        buyer: {
          firstName: users.firstName,
          lastName: users.lastName,
          profileImageUrl: users.profileImageUrl
        },
        order: {
          title: orders.title
        }
      })
      .from(reviews)
      .leftJoin(users, eq(reviews.buyerId, users.id))
      .leftJoin(orders, eq(reviews.orderId, orders.id))
      .where(eq(reviews.builderId, builderId))
      .orderBy(desc(reviews.createdAt));
    
    return result;
  }

  async updateBuilderRating(builderId: number): Promise<void> {
    // Calculate average rating
    const [result] = await db
      .select({
        avgRating: sql`AVG(${reviews.rating})::float`,
        count: sql`COUNT(*)::int`
      })
      .from(reviews)
      .where(eq(reviews.builderId, builderId));

    // Update builder
    await db
      .update(builders)
      .set({
        rating: result.avgRating?.toString() || "0",
        reviewCount: result.count || 0
      })
      .where(eq(builders.id, builderId));
  }
}

export const storage = new DatabaseStorage();
