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
  builtHubs,
  designAnalyses,
  alternativeOptions,
  tradeoffAnalyses,
  marketplaceListings,
  marketplaceInquiries,
  marketplaceTransactions,
  marketplaceMessages,
  builderNotifications,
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
  type FurnitureRating,
  type InsertFurnitureRating,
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
  type InsertMarketplaceMessage,
  type BuilderNotification,
  type InsertBuilderNotification,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, asc, sql, like, or } from "drizzle-orm";

export interface IStorage {
  // User operations - for Okta Auth
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<User>;
  updateUser(id: number, user: Partial<User>): Promise<User>;
  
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
  
  // Built Hub operations
  getAllBuiltHubs(): Promise<BuiltHub[]>;
  findNearbyBuiltHubs(zipCode: string, radius: number): Promise<BuiltHub[]>;
  getBuiltHub(id: number): Promise<BuiltHub | undefined>;
  
  // Fallback analysis operations
  getFallbackAnalysis(orderId: string): Promise<{
    designAnalysis: DesignAnalysis | null;
    alternativeOptions: AlternativeOption[];
    tradeoffAnalysis: TradeoffAnalysis | null;
  } | null>;
  
  // Helper operations for proximity calculations
  findNearbyBuilders(zipCode: string, radius: number): Promise<Builder[]>;
  
  // Builder queue management
  getPendingOrdersForRegion(location: string): Promise<Order[]>;
  submitQuote(quote: any): Promise<any>;
  updateOrderProgress(orderId: string, progress: number, milestone?: string): Promise<void>;
  
  // Marketplace operations
  getMarketplaceListings(zipCode?: string, radius?: number, category?: string): Promise<MarketplaceListing[]>;
  getMarketplaceListingsByUser(userId: string): Promise<MarketplaceListing[]>;
  getMarketplaceListing(id: number): Promise<MarketplaceListing | undefined>;
  createMarketplaceListing(listing: InsertMarketplaceListing): Promise<MarketplaceListing>;
  updateMarketplaceListing(id: number, listing: Partial<InsertMarketplaceListing>): Promise<MarketplaceListing>;
  deleteMarketplaceListing(id: number): Promise<void>;
  
  // Marketplace inquiry operations
  getMarketplaceInquiry(id: number): Promise<MarketplaceInquiry | undefined>;
  getMarketplaceInquiriesForListing(listingId: number): Promise<MarketplaceInquiry[]>;
  getMarketplaceInquiriesForUser(userId: string, type: 'buyer' | 'seller'): Promise<MarketplaceInquiry[]>;
  createMarketplaceInquiry(inquiry: InsertMarketplaceInquiry): Promise<MarketplaceInquiry>;
  updateMarketplaceInquiry(id: number, inquiry: Partial<InsertMarketplaceInquiry>): Promise<MarketplaceInquiry>;
  
  // Marketplace transaction operations
  getMarketplaceTransaction(id: number): Promise<MarketplaceTransaction | undefined>;
  getMarketplaceTransactionsByUser(userId: string, type: 'buyer' | 'seller'): Promise<MarketplaceTransaction[]>;
  createMarketplaceTransaction(transaction: InsertMarketplaceTransaction): Promise<MarketplaceTransaction>;
  updateMarketplaceTransaction(id: number, transaction: Partial<InsertMarketplaceTransaction>): Promise<MarketplaceTransaction>;
  
  // Marketplace message operations
  getMarketplaceMessages(inquiryId: number): Promise<MarketplaceMessage[]>;
  createMarketplaceMessage(message: InsertMarketplaceMessage): Promise<MarketplaceMessage>;
  
  // Builder notification operations
  createBuilderNotification(notification: InsertBuilderNotification): Promise<BuilderNotification>;
  getBuilderNotifications(userId: string): Promise<BuilderNotification[]>;
  updateBuilderNotification(id: number, notification: Partial<InsertBuilderNotification>): Promise<BuilderNotification>;
  checkBuilderAvailability(zipCode: string, radius: number): Promise<{ hasBuilders: boolean; builderCount: number }>;
  
  // Built pieces tracking for users (from completed orders)
  getUserBuiltPieces(userId: string): Promise<Order[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations - for Okta Auth
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(userData: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<User> {
    const [user] = await db
      .insert(users)
      .values({
        ...userData,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();
    return user;
  }

  async updateUser(id: number, updates: Partial<User>): Promise<User> {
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
    // Only return verified and active builders
    let whereConditions = [
      eq(builders.isActive, true),
      eq(builders.verified, true),
      eq(builders.status, 'verified')
    ];
    
    if (zipCode) {
      whereConditions.push(eq(builders.zipCode, zipCode));
    }
    
    if (maturity) {
      whereConditions.push(eq(builders.maturity, maturity));
    }
    
    return await db
      .select()
      .from(builders)
      .where(and(...whereConditions))
      .orderBy(desc(builders.rating));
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

  // Built Hub operations
  async getAllBuiltHubs(): Promise<BuiltHub[]> {
    const hubs = await db.select().from(builtHubs).where(eq(builtHubs.isActive, true));
    return hubs;
  }

  async findNearbyBuiltHubs(zipCode: string, radius: number): Promise<BuiltHub[]> {
    // For now, return all hubs (in production, implement proper geo-distance calculation)
    const hubs = await db.select().from(builtHubs).where(eq(builtHubs.isActive, true));
    
    // TODO: Implement proper distance calculation based on zipCode and radius
    // This would require a geo-coding service to convert zip codes to lat/long
    // and then calculate distances using the Haversine formula
    
    return hubs;
  }

  async getBuiltHub(id: number): Promise<BuiltHub | undefined> {
    const [hub] = await db.select().from(builtHubs).where(eq(builtHubs.id, id));
    return hub;
  }

  // Fallback analysis operations
  async getFallbackAnalysis(orderId: string): Promise<{
    designAnalysis: DesignAnalysis | null;
    alternativeOptions: AlternativeOption[];
    tradeoffAnalysis: TradeoffAnalysis | null;
  } | null> {
    try {
      // Get design analysis
      const [designAnalysis] = await db
        .select()
        .from(designAnalyses)
        .where(eq(designAnalyses.orderId, orderId));

      // Get alternative options
      const alternatives = await db
        .select()
        .from(alternativeOptions)
        .where(eq(alternativeOptions.orderId, orderId));

      // Get tradeoff analysis
      const [tradeoffAnalysis] = await db
        .select()
        .from(tradeoffAnalyses)
        .where(eq(tradeoffAnalyses.orderId, orderId));

      return {
        designAnalysis: designAnalysis || null,
        alternativeOptions: alternatives,
        tradeoffAnalysis: tradeoffAnalysis || null,
      };
    } catch (error) {
      console.error('Error fetching fallback analysis:', error);
      return null;
    }
  }

  // Helper operations for proximity calculations
  async findNearbyBuilders(zipCode: string, radius: number): Promise<Builder[]> {
    // For now, return active builders (in production, implement proper geo-distance calculation)
    const nearbyBuilders = await db
      .select()
      .from(builders)
      .where(and(
        eq(builders.isActive, true),
        eq(builders.status, 'verified')
      ))
      .limit(10); // Limit to top 10 for performance

    return nearbyBuilders;
  }

  // Builder queue management
  async getPendingOrdersForRegion(location: string): Promise<Order[]> {
    // Get orders that are pending and in similar location
    const pendingOrders = await db
      .select({
        id: orders.id,
        title: orders.title,
        description: orders.description,
        status: orders.status,
        budget: orders.budget,
        createdAt: orders.createdAt,
        buyer: {
          firstName: users.firstName,
          lastName: users.lastName,
        }
      })
      .from(orders)
      .leftJoin(users, eq(orders.buyerId, users.id))
      .where(eq(orders.status, 'pending'))
      .orderBy(desc(orders.createdAt))
      .limit(20);

    return pendingOrders;
  }

  async submitQuote(quoteData: any): Promise<any> {
    // For now, update order status to 'quoted' and store quote info
    // In a full implementation, we'd have a separate quotes table
    await db
      .update(orders)
      .set({
        status: 'quoted',
        builderId: quoteData.builderId,
        quotedAmount: quoteData.amount,
        builderNotes: quoteData.notes,
        quotedAt: new Date(),
      })
      .where(eq(orders.id, quoteData.orderId));

    return { success: true };
  }

  async updateOrderProgress(orderId: string, progress: number, milestone?: string): Promise<void> {
    // Update order progress and status
    let status = 'in_progress';
    if (progress === 100) {
      status = 'completed';
    } else if (progress > 0) {
      status = 'in_progress';
    }

    await db
      .update(orders)
      .set({
        progressPercentage: progress,
        status: status,
        updatedAt: new Date(),
      })
      .where(eq(orders.id, orderId));

    // Create order update record
    if (milestone) {
      await this.createOrderUpdate({
        orderId,
        message: `Progress updated to ${progress}% - ${milestone}`,
        status: milestone,
        createdAt: new Date(),
      });
    }
  }

  // Admin functions for builder verification
  async getPendingApplications(): Promise<any[]> {
    // Get builders with pending status (either pending_claim or pending_new)
    const pendingBuilders = await db
      .select({
        id: builders.id,
        businessName: builders.businessName,
        businessLocation: builders.businessLocation,
        businessPhone: builders.businessPhone,
        instagramUrl: builders.instagramUrl,
        status: builders.status,
        submittedAt: builders.updatedAt,
        claimedBy: users.firstName
      })
      .from(builders)
      .leftJoin(users, eq(builders.claimedBy, users.id))
      .where(or(
        eq(builders.status, 'pending_claim'),
        eq(builders.status, 'pending_new')
      ))
      .orderBy(desc(builders.updatedAt));

    return pendingBuilders;
  }

  async approveApplication(applicationId: number, adminUserId: string): Promise<boolean> {
    try {
      await db
        .update(builders)
        .set({
          status: 'verified',
          verified: true,
          updatedAt: new Date(),
        })
        .where(eq(builders.id, applicationId));

      return true;
    } catch (error) {
      console.error('Error approving application:', error);
      return false;
    }
  }

  async rejectApplication(applicationId: number, adminUserId: string, notes: string): Promise<boolean> {
    try {
      await db
        .update(builders)
        .set({
          status: 'identified',
          adminNotes: notes,
          updatedAt: new Date(),
        })
        .where(eq(builders.id, applicationId));

      return true;
    } catch (error) {
      console.error('Error rejecting application:', error);
      return false;
    }
  }
  async getVerifiedBuilders(): Promise<Builder[]> {
    // Return only verified and active builders
    const buildersData = await db
      .select()
      .from(builders)
      .where(and(
        eq(builders.verified, true),
        eq(builders.status, 'verified'),
        eq(builders.isActive, true)
      ));
    return buildersData;
  }

  // Marketplace operations implementation
  async getMarketplaceListings(zipCode?: string, radius?: number, category?: string): Promise<MarketplaceListing[]> {
    let query = db
      .select()
      .from(marketplaceListings)
      .where(eq(marketplaceListings.status, "active"));

    if (category) {
      query = query.where(eq(marketplaceListings.category, category));
    }

    if (zipCode) {
      // For now, filter by exact zip code. In production, you'd want geographic distance calculation
      query = query.where(eq(marketplaceListings.zipCode, zipCode));
    }

    return await query.orderBy(desc(marketplaceListings.createdAt));
  }

  async getMarketplaceListingsByUser(userId: string): Promise<MarketplaceListing[]> {
    return await db
      .select()
      .from(marketplaceListings)
      .where(eq(marketplaceListings.sellerId, userId))
      .orderBy(desc(marketplaceListings.createdAt));
  }

  async getMarketplaceListing(id: number): Promise<MarketplaceListing | undefined> {
    const [listing] = await db
      .select()
      .from(marketplaceListings)
      .where(eq(marketplaceListings.id, id));
    return listing;
  }

  async createMarketplaceListing(listing: InsertMarketplaceListing): Promise<MarketplaceListing> {
    const [newListing] = await db
      .insert(marketplaceListings)
      .values(listing)
      .returning();
    return newListing;
  }

  async updateMarketplaceListing(id: number, listing: Partial<InsertMarketplaceListing>): Promise<MarketplaceListing> {
    const [updatedListing] = await db
      .update(marketplaceListings)
      .set({ ...listing, updatedAt: new Date() })
      .where(eq(marketplaceListings.id, id))
      .returning();
    return updatedListing;
  }

  async deleteMarketplaceListing(id: number): Promise<void> {
    await db
      .delete(marketplaceListings)
      .where(eq(marketplaceListings.id, id));
  }

  // Marketplace inquiry operations
  async getMarketplaceInquiry(id: number): Promise<MarketplaceInquiry | undefined> {
    const [inquiry] = await db
      .select()
      .from(marketplaceInquiries)
      .where(eq(marketplaceInquiries.id, id));
    return inquiry;
  }

  async getMarketplaceInquiriesForListing(listingId: number): Promise<MarketplaceInquiry[]> {
    return await db
      .select()
      .from(marketplaceInquiries)
      .where(eq(marketplaceInquiries.listingId, listingId))
      .orderBy(desc(marketplaceInquiries.createdAt));
  }

  async getMarketplaceInquiriesForUser(userId: string, type: 'buyer' | 'seller'): Promise<MarketplaceInquiry[]> {
    const field = type === 'buyer' ? marketplaceInquiries.buyerId : marketplaceInquiries.sellerId;
    return await db
      .select()
      .from(marketplaceInquiries)
      .where(eq(field, userId))
      .orderBy(desc(marketplaceInquiries.createdAt));
  }

  async createMarketplaceInquiry(inquiry: InsertMarketplaceInquiry): Promise<MarketplaceInquiry> {
    const [newInquiry] = await db
      .insert(marketplaceInquiries)
      .values(inquiry)
      .returning();
    return newInquiry;
  }

  async updateMarketplaceInquiry(id: number, inquiry: Partial<InsertMarketplaceInquiry>): Promise<MarketplaceInquiry> {
    const [updatedInquiry] = await db
      .update(marketplaceInquiries)
      .set({ ...inquiry, updatedAt: new Date() })
      .where(eq(marketplaceInquiries.id, id))
      .returning();
    return updatedInquiry;
  }

  // Marketplace transaction operations
  async getMarketplaceTransaction(id: number): Promise<MarketplaceTransaction | undefined> {
    const [transaction] = await db
      .select()
      .from(marketplaceTransactions)
      .where(eq(marketplaceTransactions.id, id));
    return transaction;
  }

  async getMarketplaceTransactionsByUser(userId: string, type: 'buyer' | 'seller'): Promise<MarketplaceTransaction[]> {
    const field = type === 'buyer' ? marketplaceTransactions.buyerId : marketplaceTransactions.sellerId;
    return await db
      .select()
      .from(marketplaceTransactions)
      .where(eq(field, userId))
      .orderBy(desc(marketplaceTransactions.createdAt));
  }

  async createMarketplaceTransaction(transaction: InsertMarketplaceTransaction): Promise<MarketplaceTransaction> {
    const [newTransaction] = await db
      .insert(marketplaceTransactions)
      .values(transaction)
      .returning();
    return newTransaction;
  }

  async updateMarketplaceTransaction(id: number, transaction: Partial<InsertMarketplaceTransaction>): Promise<MarketplaceTransaction> {
    const [updatedTransaction] = await db
      .update(marketplaceTransactions)
      .set(transaction)
      .where(eq(marketplaceTransactions.id, id))
      .returning();
    return updatedTransaction;
  }

  // Marketplace message operations
  async getMarketplaceMessages(inquiryId: number): Promise<MarketplaceMessage[]> {
    return await db
      .select()
      .from(marketplaceMessages)
      .where(eq(marketplaceMessages.inquiryId, inquiryId))
      .orderBy(asc(marketplaceMessages.createdAt));
  }

  async createMarketplaceMessage(message: InsertMarketplaceMessage): Promise<MarketplaceMessage> {
    const [newMessage] = await db
      .insert(marketplaceMessages)
      .values(message)
      .returning();
    return newMessage;
  }

  // Built pieces tracking for users (from completed orders)
  async getUserBuiltPieces(userId: string): Promise<Order[]> {
    return await db
      .select()
      .from(orders)
      .where(and(
        eq(orders.buyerId, userId),
        eq(orders.status, "completed")
      ))
      .orderBy(desc(orders.actualCompletion));
  }

  // Builder notification operations
  async createBuilderNotification(notification: InsertBuilderNotification): Promise<BuilderNotification> {
    const [newNotification] = await db
      .insert(builderNotifications)
      .values(notification)
      .returning();
    return newNotification;
  }

  async getBuilderNotifications(userId: string): Promise<BuilderNotification[]> {
    return await db
      .select()
      .from(builderNotifications)
      .where(and(
        eq(builderNotifications.userId, userId),
        eq(builderNotifications.isActive, true)
      ))
      .orderBy(desc(builderNotifications.createdAt));
  }

  async updateBuilderNotification(id: number, notification: Partial<InsertBuilderNotification>): Promise<BuilderNotification> {
    const [updatedNotification] = await db
      .update(builderNotifications)
      .set({
        ...notification,
        updatedAt: new Date(),
      })
      .where(eq(builderNotifications.id, id))
      .returning();
    return updatedNotification;
  }

  async checkBuilderAvailability(zipCode: string, radius: number): Promise<{ hasBuilders: boolean; builderCount: number }> {
    // In a real implementation, we'd use geographic distance calculations
    // For now, check if any verified builders exist in the same ZIP code area
    const builderCount = await db
      .select({ count: sql<number>`count(*)`.as('count') })
      .from(builders)
      .where(and(
        eq(builders.zipCode, zipCode),
        eq(builders.isActive, true),
        eq(builders.verified, true),
        eq(builders.status, 'verified')
      ));

    const count = builderCount[0]?.count || 0;
    return {
      hasBuilders: count > 0,
      builderCount: count
    };
  }
}

export const storage = new DatabaseStorage();
