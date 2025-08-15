import {
  users,
  builders,
  orders,
  portfolioItems,
  messages,
  orderUpdates,
  reviews,
  builderApplications as legacyBuilderApplications,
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
  type BuilderApplication as LegacyBuilderApplication,
  type InsertBuilderApplication as LegacyInsertBuilderApplication,
  type InsertBuilderApplication,
  type ApplicationPortfolio,
  type InsertApplicationPortfolio,
  type ApplicationReferral,
  type InsertApplicationReferral,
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
  type BuilderIdVerification,
  type InsertBuilderIdVerification,
  type PointsConfiguration,
  type InsertPointsConfiguration,
  type BuilderPoints,
  type InsertBuilderPoints,
  type BuilderPointsSummary,
  type InsertBuilderPointsSummary,
  type PointsRewards,
  type InsertPointsRewards,
  type PointsRedemptions,
  type InsertPointsRedemptions,
  type BuilderVotes,
  type InsertBuilderVotes,
  type BuilderVoteResponses,
  type InsertBuilderVoteResponses,
  type VestingSchedule,
  type InsertVestingSchedule,
  type BuilderVestingAssignment,
  type InsertBuilderVestingAssignment,
  type FeatureFlag,
  type InsertFeatureFlag,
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
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, asc, sql, like, or, inArray, ne } from "drizzle-orm";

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
  submitBuilderApplication(application: LegacyInsertBuilderApplication): Promise<LegacyBuilderApplication>;
  
  // Admin operations
  getPendingApplications(): Promise<LegacyBuilderApplication[]>;
  approveApplication(applicationId: number, adminId: string): Promise<LegacyBuilderApplication | null>;
  rejectApplication(applicationId: number, adminId: string, notes: string): Promise<LegacyBuilderApplication | null>;

  // Builder verification workflow operations
  createBuilderApplication(application: InsertBuilderApplication): Promise<BuilderApplication>;
  createApplicationPortfolio(portfolio: InsertApplicationPortfolio): Promise<ApplicationPortfolio>;
  createApplicationReferral(referral: InsertApplicationReferral): Promise<ApplicationReferral>;
  getBuilderApplicationByUser(userId: string): Promise<BuilderApplication | null>;
  getBuilderApplications(status?: string): Promise<BuilderApplication[]>;
  getBuilderApplicationWithDetails(applicationId: number): Promise<(BuilderApplication & {
    portfolioItems: ApplicationPortfolio[];
    referrals: ApplicationReferral[];
  }) | null>;
  reviewBuilderApplication(
    applicationId: number,
    status: string,
    adminReviewerId: string,
    adminNotes?: string,
    rejectionReason?: string
  ): Promise<BuilderApplication>;
  createBuilderFromApplication(applicationId: number): Promise<Builder>;
  verifyApplicationReferral(
    referralId: number,
    verified: boolean,
    verificationNotes?: string
  ): Promise<ApplicationReferral>;
  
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
  
  // Order messages with photo uploads
  createMessage(message: InsertMessage): Promise<Message>;
  getMessagesByOrderId(orderId: string): Promise<Message[]>;
  markMessagesAsRead(orderId: string, userId: string): Promise<void>;
  getUnreadMessageCount(userId: string): Promise<number>;
  
  // Metrics-based rating methods
  calculateMetricsBasedRating(orderId: string): Promise<void>;
  createMetricsReview(review: Partial<Review>): Promise<Review>;
  getBuilderRatings(builderId: number): Promise<any>;
  
  // Builder notification operations
  createBuilderNotification(notification: InsertBuilderNotification): Promise<BuilderNotification>;
  getBuilderNotifications(userId: string): Promise<BuilderNotification[]>;
  updateBuilderNotification(id: number, notification: Partial<InsertBuilderNotification>): Promise<BuilderNotification>;
  checkBuilderAvailability(zipCode: string, radius: number): Promise<{ hasBuilders: boolean; builderCount: number }>;
  
  // Built pieces tracking for users (from completed orders)
  getUserBuiltPieces(userId: string): Promise<Order[]>;
  
  // Admin Points System operations
  getPointsTransactionsForAdmin(status?: string): Promise<any[]>;
  reviewPointsTransaction(transactionId: number, reviewData: { status: string; notes?: string; reviewedBy: number; reviewedAt: Date }): Promise<any>;
  getPointsConfiguration(): Promise<PointsConfiguration[]>;
  updatePointsConfiguration(configId: number, updateData: Partial<PointsConfiguration>): Promise<PointsConfiguration>;
  getBuilderPointsSummariesForAdmin(): Promise<any[]>;
  adjustBuilderPoints(builderId: number, adjustmentData: { points: number; reason: string; adjustedBy: number; adjustedAt: Date }): Promise<any>;
  
  // Vesting Schedule operations
  getVestingSchedules(): Promise<VestingSchedule[]>;
  createVestingSchedule(schedule: InsertVestingSchedule): Promise<VestingSchedule>;
  updateVestingSchedule(id: number, schedule: Partial<VestingSchedule>): Promise<VestingSchedule>;
  deleteVestingSchedule(id: number): Promise<void>;
  getAllBuilderVestingAssignments(builderId?: number): Promise<any[]>;
  createBuilderVestingAssignment(assignment: InsertBuilderVestingAssignment): Promise<BuilderVestingAssignment>;
  updateVestingCalculation(assignmentId: number): Promise<void>;
  processAllVestingSchedules(): Promise<void>;
  
  // Builder Equity Dashboard operations
  getBuilderEquityData(builderId: number): Promise<any>;
  getBuilderPointsHistory(builderId: number): Promise<any[]>;
  getBuilderVestingAssignments(builderId: number): Promise<any[]>;
  getBuilderDividendHistory(builderId: number): Promise<any[]>;
  createBuybackRequest(builderId: number, points: number): Promise<any>;
  
  // Metrics-based rating system
  calculateMetricsBasedRating(orderId: string): Promise<void>;
  createMetricsReview(review: Partial<Review>): Promise<Review>;
  getBuilderRatings(builderId: number): Promise<any>;
  
  // Feature flag operations
  getFeatureFlags(): Promise<FeatureFlag[]>;
  getFeatureFlag(key: string): Promise<FeatureFlag | undefined>;
  updateFeatureFlag(key: string, enabled: boolean, updatedBy?: number): Promise<FeatureFlag>;

  // ======== SUPPLIER SYSTEM OPERATIONS ========
  
  // Supplier profile operations
  getSupplier(id: number): Promise<Supplier | undefined>;
  getSupplierByBuilderId(builderId: number): Promise<Supplier | undefined>;
  createSupplier(supplier: InsertSupplier): Promise<Supplier>;
  updateSupplier(id: number, supplier: Partial<InsertSupplier>): Promise<Supplier>;
  getNearbySuppliers(zipCode: string, radius: number): Promise<Supplier[]>;
  getPendingSuppliers(): Promise<Supplier[]>;
  approveSupplier(id: number, adminId: number): Promise<Supplier>;
  
  // Material system operations
  getMaterialCategories(parentId?: number): Promise<MaterialCategory[]>;
  createMaterialCategory(category: InsertMaterialCategory): Promise<MaterialCategory>;
  getMaterials(categoryId?: number): Promise<Material[]>;
  getMaterial(id: number): Promise<Material | undefined>;
  createMaterial(material: InsertMaterial): Promise<Material>;
  searchMaterials(query: string, categoryId?: number): Promise<Material[]>;
  
  // Supplier inventory operations
  getSupplierInventory(supplierId: number): Promise<SupplierInventory[]>;
  createSupplierInventoryItem(item: InsertSupplierInventory): Promise<SupplierInventory>;
  updateSupplierInventoryItem(id: number, item: Partial<InsertSupplierInventory>): Promise<SupplierInventory>;
  deleteSupplierInventoryItem(id: number): Promise<void>;
  searchInventory(materialId: number, zipCode: string, radius: number): Promise<SupplierInventory[]>;
  
  // Builder material management
  getBuilderMaterials(builderId: number): Promise<BuilderMaterial[]>;
  createBuilderMaterial(material: InsertBuilderMaterial): Promise<BuilderMaterial>;
  updateBuilderMaterial(id: number, material: Partial<InsertBuilderMaterial>): Promise<BuilderMaterial>;
  deleteBuilderMaterial(id: number): Promise<void>;
  
  // Order material planning
  getOrderMaterials(orderId: string): Promise<OrderMaterial[]>;
  createOrderMaterial(orderMaterial: InsertOrderMaterial): Promise<OrderMaterial>;
  updateOrderMaterial(id: number, orderMaterial: Partial<InsertOrderMaterial>): Promise<OrderMaterial>;
  
  // Material ordering between builders and suppliers
  getMaterialOrders(builderId?: number, supplierId?: number): Promise<MaterialOrder[]>;
  createMaterialOrder(order: InsertMaterialOrder): Promise<MaterialOrder>;
  updateMaterialOrder(id: string, order: Partial<InsertMaterialOrder>): Promise<MaterialOrder>;
  getMaterialOrderItems(orderId: string): Promise<MaterialOrderItem[]>;
  createMaterialOrderItem(item: InsertMaterialOrderItem): Promise<MaterialOrderItem>;

  // Makerspace verification operations
  createMakerspaceVerification(verification: InsertMakerspaceVerification): Promise<MakerspaceVerification>;
  getMakerspaceVerification(id: number): Promise<MakerspaceVerification | undefined>;
  getMakerspaceVerificationByUserId(userId: string): Promise<MakerspaceVerification | undefined>;
  updateMakerspaceVerification(id: number, updates: Partial<InsertMakerspaceVerification>): Promise<MakerspaceVerification>;

  // Admin task operations
  createAdminTask(task: InsertAdminTask): Promise<AdminTask>;
  
  // User operations extensions
  getUserByAuth0Id(auth0Id: string): Promise<User | undefined>;
  updateUserType(auth0Id: string, userType: string): Promise<User>;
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
    // Return active builders (for demo purposes, include both verified and identified builders)
    let whereConditions = [
      eq(builders.isActive, true)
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

  // Builder Points System Methods

  // ID Verification Methods
  async createBuilderIdVerification(verification: InsertBuilderIdVerification): Promise<BuilderIdVerification> {
    const [newVerification] = await db
      .insert(builderIdVerification)
      .values(verification)
      .returning();
    return newVerification;
  }

  async getBuilderIdVerification(builderId: number): Promise<BuilderIdVerification | undefined> {
    const [verification] = await db
      .select()
      .from(builderIdVerification)
      .where(eq(builderIdVerification.builderId, builderId))
      .orderBy(desc(builderIdVerification.createdAt))
      .limit(1);
    return verification;
  }

  async updateBuilderIdVerification(id: number, updates: Partial<InsertBuilderIdVerification>): Promise<BuilderIdVerification> {
    const [updatedVerification] = await db
      .update(builderIdVerification)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(builderIdVerification.id, id))
      .returning();
    return updatedVerification;
  }

  // Points Configuration Methods
  async getPointsConfiguration(): Promise<PointsConfiguration[]> {
    return await db
      .select()
      .from(pointsConfiguration)
      .where(eq(pointsConfiguration.isActive, true))
      .orderBy(pointsConfiguration.category, pointsConfiguration.configKey);
  }

  async getPointsConfigByKey(configKey: string): Promise<PointsConfiguration | undefined> {
    const [config] = await db
      .select()
      .from(pointsConfiguration)
      .where(and(
        eq(pointsConfiguration.configKey, configKey),
        eq(pointsConfiguration.isActive, true)
      ))
      .limit(1);
    return config;
  }

  async updatePointsConfiguration(configKey: string, configValue: number): Promise<PointsConfiguration> {
    const [updatedConfig] = await db
      .update(pointsConfiguration)
      .set({ 
        configValue: configValue.toString(),
        updatedAt: new Date()
      })
      .where(eq(pointsConfiguration.configKey, configKey))
      .returning();
    return updatedConfig;
  }

  // Builder Points Methods
  async awardBuilderPoints(points: InsertBuilderPoints): Promise<BuilderPoints> {
    const [newPoints] = await db
      .insert(builderPoints)
      .values(points)
      .returning();
    
    // Update summary
    await this.updateBuilderPointsSummary(points.builderId);
    return newPoints;
  }

  async getBuilderPointsHistory(builderId: number, limit = 50): Promise<BuilderPoints[]> {
    return await db
      .select()
      .from(builderPoints)
      .where(eq(builderPoints.builderId, builderId))
      .orderBy(desc(builderPoints.awardedAt))
      .limit(limit);
  }

  async reverseBuilderPoints(pointsId: number, reversedBy: string, reason: string): Promise<BuilderPoints> {
    const [reversedPoints] = await db
      .update(builderPoints)
      .set({
        reversedAt: new Date(),
        reversedBy,
        reversalReason: reason
      })
      .where(eq(builderPoints.id, pointsId))
      .returning();
    
    // Update summary after reversal
    await this.updateBuilderPointsSummary(reversedPoints.builderId);
    return reversedPoints;
  }

  // Builder Points Summary Methods
  async getBuilderPointsSummary(builderId: number): Promise<BuilderPointsSummary | undefined> {
    const [summary] = await db
      .select()
      .from(builderPointsSummary)
      .where(eq(builderPointsSummary.builderId, builderId))
      .limit(1);
    return summary;
  }

  async updateBuilderPointsSummary(builderId: number): Promise<BuilderPointsSummary> {
    // Calculate totals from points ledger
    const pointsAgg = await db
      .select({
        totalPoints: sql<number>`COALESCE(SUM(CASE WHEN reversed_at IS NULL THEN points ELSE 0 END), 0)`.as('totalPoints'),
        lifetimePoints: sql<number>`COALESCE(SUM(CASE WHEN points > 0 AND reversed_at IS NULL THEN points ELSE 0 END), 0)`.as('lifetimePoints')
      })
      .from(builderPoints)
      .where(eq(builderPoints.builderId, builderId));

    // Calculate redemptions
    const redemptionsAgg = await db
      .select({
        spentPoints: sql<number>`COALESCE(SUM(points_spent), 0)`.as('spentPoints')
      })
      .from(pointsRedemptions)
      .where(and(
        eq(pointsRedemptions.builderId, builderId),
        inArray(pointsRedemptions.status, ['approved', 'shipped', 'delivered'])
      ));

    // Get completed orders count and revenue
    const ordersAgg = await db
      .select({
        piecesBuilt: sql<number>`COUNT(*)`.as('piecesBuilt'),
        revenueGenerated: sql<number>`COALESCE(SUM(budget::decimal), 0)`.as('revenueGenerated')
      })
      .from(orders)
      .where(and(
        eq(orders.builderId, builderId),
        eq(orders.status, 'completed')
      ));

    // Calculate active months (rough estimate based on order history)
    const firstOrderDate = await db
      .select({ firstOrder: sql<Date>`MIN(created_at)`.as('firstOrder') })
      .from(orders)
      .where(eq(orders.builderId, builderId));

    const monthsSinceFirst = firstOrderDate[0]?.firstOrder 
      ? Math.max(1, Math.ceil((Date.now() - firstOrderDate[0].firstOrder.getTime()) / (1000 * 60 * 60 * 24 * 30)))
      : 0;

    const totalPoints = parseFloat(pointsAgg[0]?.totalPoints?.toString() || '0');
    const spentPoints = parseFloat(redemptionsAgg[0]?.spentPoints?.toString() || '0');
    const availablePoints = totalPoints - spentPoints;
    const lifetimePoints = parseFloat(pointsAgg[0]?.lifetimePoints?.toString() || '0');
    const piecesBuilt = parseInt(ordersAgg[0]?.piecesBuilt?.toString() || '0');
    const revenueGenerated = parseFloat(ordersAgg[0]?.revenueGenerated?.toString() || '0');

    // Calculate tier based on lifetime points
    const currentTier = this.calculateBuilderTier(lifetimePoints);
    const votingPower = this.calculateVotingPower(availablePoints, currentTier);

    // Upsert summary
    const [updatedSummary] = await db
      .insert(builderPointsSummary)
      .values({
        builderId,
        totalPoints: totalPoints.toString(),
        availablePoints: availablePoints.toString(),
        lifetimePoints: lifetimePoints.toString(),
        piecesBuilt,
        revenueGenerated: revenueGenerated.toString(),
        activeMonths: monthsSinceFirst,
        currentTier,
        votingPower: votingPower.toString(),
        lastCalculatedAt: new Date()
      })
      .onConflictDoUpdate({
        target: builderPointsSummary.builderId,
        set: {
          totalPoints: totalPoints.toString(),
          availablePoints: availablePoints.toString(),
          lifetimePoints: lifetimePoints.toString(),
          piecesBuilt,
          revenueGenerated: revenueGenerated.toString(),
          activeMonths: monthsSinceFirst,
          currentTier,
          votingPower: votingPower.toString(),
          lastCalculatedAt: new Date(),
          updatedAt: new Date()
        }
      })
      .returning();

    return updatedSummary;
  }

  private calculateBuilderTier(lifetimePoints: number): string {
    if (lifetimePoints >= 50000) return 'Diamond';
    if (lifetimePoints >= 25000) return 'Platinum';
    if (lifetimePoints >= 10000) return 'Gold';
    if (lifetimePoints >= 5000) return 'Silver';
    return 'Bronze';
  }

  private calculateVotingPower(availablePoints: number, tier: string): number {
    const tierMultiplier = {
      'Bronze': 1.0,
      'Silver': 1.2,
      'Gold': 1.5,
      'Platinum': 2.0,
      'Diamond': 3.0
    };
    return Math.floor(availablePoints * (tierMultiplier[tier as keyof typeof tierMultiplier] || 1.0));
  }

  // Rewards Methods
  async getPointsRewards(category?: string, isSpecialEvent?: boolean): Promise<PointsRewards[]> {
    const conditions = [eq(pointsRewards.isActive, true)];
    
    if (category) {
      conditions.push(eq(pointsRewards.category, category));
    }
    
    if (isSpecialEvent !== undefined) {
      conditions.push(eq(pointsRewards.isSpecialEvent, isSpecialEvent));
    }

    return await db
      .select()
      .from(pointsRewards)
      .where(and(...conditions))
      .orderBy(pointsRewards.pointsCost, pointsRewards.title);
  }

  async getPointsReward(id: number): Promise<PointsRewards | undefined> {
    const [reward] = await db
      .select()
      .from(pointsRewards)
      .where(eq(pointsRewards.id, id))
      .limit(1);
    return reward;
  }

  async createPointsRedemption(redemption: InsertPointsRedemptions): Promise<PointsRedemptions> {
    // Generate unique redemption code
    const redemptionCode = `BIBF-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
    
    const [newRedemption] = await db
      .insert(pointsRedemptions)
      .values({
        ...redemption,
        redemptionCode
      })
      .returning();
    
    // Update builder points summary
    await this.updateBuilderPointsSummary(redemption.builderId);
    return newRedemption;
  }

  async getBuilderRedemptions(builderId: number): Promise<PointsRedemptions[]> {
    return await db
      .select()
      .from(pointsRedemptions)
      .where(eq(pointsRedemptions.builderId, builderId))
      .orderBy(desc(pointsRedemptions.createdAt));
  }

  async updateRedemptionStatus(id: number, status: string, updates: Partial<InsertPointsRedemptions> = {}): Promise<PointsRedemptions> {
    const [updatedRedemption] = await db
      .update(pointsRedemptions)
      .set({
        status,
        ...updates,
        updatedAt: new Date()
      })
      .where(eq(pointsRedemptions.id, id))
      .returning();
    return updatedRedemption;
  }

  // Voting Methods
  async getActiveVotes(builderId?: number): Promise<BuilderVotes[]> {
    const now = new Date();
    let conditions = [
      eq(builderVotes.isActive, true),
      sql`${builderVotes.endDate} > ${now}`
    ];

    if (builderId) {
      // Check if builder meets minimum requirements
      const summary = await this.getBuilderPointsSummary(builderId);
      if (summary) {
        // Additional filtering based on tier/points could be added here
      }
    }

    return await db
      .select()
      .from(builderVotes)
      .where(and(...conditions))
      .orderBy(builderVotes.endDate);
  }

  async getBuilderVoteResponse(voteId: string, builderId: number): Promise<BuilderVoteResponses | undefined> {
    const [response] = await db
      .select()
      .from(builderVoteResponses)
      .where(and(
        eq(builderVoteResponses.voteId, voteId),
        eq(builderVoteResponses.builderId, builderId)
      ))
      .limit(1);
    return response;
  }

  async submitBuilderVote(vote: InsertBuilderVoteResponses): Promise<BuilderVoteResponses> {
    const [newVote] = await db
      .insert(builderVoteResponses)
      .values(vote)
      .returning();
    return newVote;
  }

  async getVoteResults(voteId: string): Promise<any> {
    const results = await db
      .select({
        selectedOption: builderVoteResponses.selectedOption,
        totalVotes: sql<number>`COUNT(*)`.as('totalVotes'),
        totalVotingPower: sql<number>`SUM(voting_power_used)`.as('totalVotingPower')
      })
      .from(builderVoteResponses)
      .where(eq(builderVoteResponses.voteId, voteId))
      .groupBy(builderVoteResponses.selectedOption)
      .orderBy(sql`SUM(voting_power_used) DESC`);

    return results;
  }

  // Points Calculation Methods (called automatically when orders are completed, revenue is generated, etc.)
  async calculateAndAwardOrderCompletionPoints(orderId: number): Promise<void> {
    const order = await this.getOrder(orderId);
    if (!order || !order.builderId || order.status !== 'completed') return;

    // Get configuration values
    const piecesBuiltMultiplier = await this.getPointsConfigByKey('pieces_built_multiplier');
    const revenuePercentage = await this.getPointsConfigByKey('revenue_percentage');
    
    const piecesPoints = parseFloat(piecesBuiltMultiplier?.configValue || '100');
    const revenuePoints = Math.floor((parseFloat(order.budget || '0') * parseFloat(revenuePercentage?.configValue || '0.05')));

    // Award points for completing a piece
    await this.awardBuilderPoints({
      builderId: order.builderId,
      pointType: 'pieces_built',
      points: piecesPoints.toString(),
      description: `Completed furniture piece: ${order.title}`,
      referenceId: orderId.toString(),
      referenceTable: 'orders',
      calculationMethod: `pieces_built_multiplier: ${piecesPoints}`
    });

    // Award points for revenue generated
    if (revenuePoints > 0) {
      await this.awardBuilderPoints({
        builderId: order.builderId,
        pointType: 'revenue_generated',
        points: revenuePoints.toString(),
        description: `Revenue generated from order: $${order.budget}`,
        referenceId: orderId.toString(),
        referenceTable: 'orders',
        calculationMethod: `budget * revenue_percentage: ${order.budget} * ${revenuePercentage?.configValue}`
      });
    }

    // Check for tier bonuses
    await this.checkAndAwardTierBonus(order.builderId);
  }

  private async checkAndAwardTierBonus(builderId: number): Promise<void> {
    const summary = await this.getBuilderPointsSummary(builderId);
    if (!summary) return;

    const newTier = this.calculateBuilderTier(parseFloat(summary.lifetimePoints));
    
    // If tier has upgraded, award bonus points
    if (newTier !== summary.currentTier) {
      const tierBonuses = {
        'Silver': 500,
        'Gold': 1500,
        'Platinum': 5000,
        'Diamond': 15000
      };

      const bonusPoints = tierBonuses[newTier as keyof typeof tierBonuses];
      if (bonusPoints) {
        await this.awardBuilderPoints({
          builderId,
          pointType: 'tier_bonus',
          points: bonusPoints.toString(),
          description: `Tier upgrade bonus: Reached ${newTier} tier`,
          calculationMethod: `Tier upgrade to ${newTier}`
        });
      }
    }
  }

  // Admin Points System implementation methods
  async getPointsTransactionsForAdmin(status?: string): Promise<any[]> {
    const query = db.select({
      id: sql`points_transactions.id`,
      builderId: sql`points_transactions.builder_id`,
      builderName: sql`builders.business_name`,
      pointType: sql`points_transactions.point_type`,
      points: sql`points_transactions.points`,
      description: sql`points_transactions.description`,
      status: sql`points_transactions.status`,
      referenceId: sql`points_transactions.reference_id`,
      referenceTable: sql`points_transactions.reference_table`,
      createdAt: sql`points_transactions.created_at`,
      reviewedBy: sql`points_transactions.reviewed_by`,
      reviewedAt: sql`points_transactions.reviewed_at`,
      reviewNotes: sql`points_transactions.review_notes`
    })
      .from(sql`points_transactions`)
      .leftJoin(sql`builders`, sql`points_transactions.builder_id = builders.id`);

    if (status) {
      query.where(sql`points_transactions.status = ${status}`);
    }

    return await query.orderBy(sql`points_transactions.created_at DESC`);
  }

  async reviewPointsTransaction(transactionId: number, reviewData: { status: string; notes?: string; reviewedBy: number; reviewedAt: Date }): Promise<any> {
    const result = await db.execute(sql`
      UPDATE points_transactions 
      SET status = ${reviewData.status}, 
          reviewed_by = ${reviewData.reviewedBy.toString()}, 
          reviewed_at = ${reviewData.reviewedAt.toISOString()},
          review_notes = ${reviewData.notes || null}
      WHERE id = ${transactionId}
      RETURNING *
    `);

    // If approved, apply the points to the builder's summary
    if (reviewData.status === 'approved') {
      const transaction = result.rows[0];
      if (transaction) {
        await this.applyApprovedPointsTransaction(transaction);
      }
    }

    return result.rows[0];
  }

  private async applyApprovedPointsTransaction(transaction: any): Promise<void> {
    const points = parseFloat(transaction.points);
    const builderId = parseInt(transaction.builder_id);

    // Update builder points summary
    await db.execute(sql`
      UPDATE builder_points_summary 
      SET total_points = total_points + ${points},
          available_points = available_points + ${points},
          lifetime_points = lifetime_points + ${points > 0 ? points : 0},
          last_calculated_at = NOW()
      WHERE builder_id = ${builderId}
    `);

    // Recalculate tier and voting power
    await this.updateBuilderPointsSummary(builderId);
  }

  async getPointsConfiguration(): Promise<PointsConfiguration[]> {
    const result = await db.execute(sql`
      SELECT * FROM points_configuration 
      ORDER BY category, config_key
    `);
    return result.rows as PointsConfiguration[];
  }

  async updatePointsConfiguration(configId: number, updateData: Partial<PointsConfiguration>): Promise<PointsConfiguration> {
    const result = await db.execute(sql`
      UPDATE points_configuration 
      SET config_value = ${updateData.configValue || 0},
          description = ${updateData.description || ''},
          is_active = ${updateData.isActive !== undefined ? updateData.isActive : true},
          updated_at = NOW()
      WHERE id = ${configId}
      RETURNING *
    `);
    return result.rows[0] as PointsConfiguration;
  }

  async getBuilderPointsSummariesForAdmin(): Promise<any[]> {
    const result = await db.execute(sql`
      SELECT 
        bps.id,
        bps.builder_id as "builderId",
        b.business_name as "builderName",
        bps.total_points as "totalPoints",
        bps.available_points as "availablePoints",
        bps.lifetime_points as "lifetimePoints",
        bps.pieces_built as "piecesBuilt",
        bps.revenue_generated as "revenueGenerated",
        bps.current_tier as "currentTier",
        bps.active_months as "activeMonths",
        biv.verification_status as "verificationStatus"
      FROM builder_points_summary bps
      LEFT JOIN builders b ON bps.builder_id = b.id
      LEFT JOIN builder_id_verification biv ON b.id = biv.builder_id
      ORDER BY bps.lifetime_points DESC
    `);
    return result.rows;
  }

  async adjustBuilderPoints(builderId: number, adjustmentData: { points: number; reason: string; adjustedBy: number; adjustedAt: Date }): Promise<any> {
    // Create a transaction record
    const transactionResult = await db.execute(sql`
      INSERT INTO points_transactions (builder_id, point_type, points, description, status, reviewed_by, reviewed_at)
      VALUES (${builderId}, 'manual_adjustment', ${adjustmentData.points}, ${adjustmentData.reason}, 'approved', ${adjustmentData.adjustedBy.toString()}, ${adjustmentData.adjustedAt.toISOString()})
      RETURNING *
    `);

    // Apply the adjustment immediately since it's admin-approved
    await db.execute(sql`
      UPDATE builder_points_summary 
      SET total_points = total_points + ${adjustmentData.points},
          available_points = available_points + ${adjustmentData.points},
          lifetime_points = lifetime_points + ${adjustmentData.points > 0 ? adjustmentData.points : 0},
          last_calculated_at = NOW()
      WHERE builder_id = ${builderId}
    `);

    // Recalculate tier and voting power
    await this.updateBuilderPointsSummary(builderId);

    return transactionResult.rows[0];
  }

  // Vesting Schedule implementation methods
  async getVestingSchedules(): Promise<VestingSchedule[]> {
    return await db.select().from(vestingSchedules).orderBy(desc(vestingSchedules.createdAt));
  }

  async createVestingSchedule(schedule: InsertVestingSchedule): Promise<VestingSchedule> {
    const [newSchedule] = await db.insert(vestingSchedules).values(schedule).returning();
    return newSchedule;
  }

  async updateVestingSchedule(id: number, schedule: Partial<VestingSchedule>): Promise<VestingSchedule> {
    const [updated] = await db
      .update(vestingSchedules)
      .set({ ...schedule, updatedAt: new Date() })
      .where(eq(vestingSchedules.id, id))
      .returning();
    return updated;
  }

  async deleteVestingSchedule(id: number): Promise<void> {
    await db.delete(vestingSchedules).where(eq(vestingSchedules.id, id));
  }

  async getAllBuilderVestingAssignments(builderId?: number): Promise<any[]> {
    let query = db.select({
      id: builderVestingAssignments.id,
      builderId: builderVestingAssignments.builderId,
      builderName: builders.businessName,
      vestingScheduleId: builderVestingAssignments.vestingScheduleId,
      scheduleName: vestingSchedules.scheduleName,
      vestingType: vestingSchedules.vestingType,
      startDate: builderVestingAssignments.startDate,
      totalPointsAllocated: builderVestingAssignments.totalPointsAllocated,
      vestedPoints: builderVestingAssignments.vestedPoints,
      unvestedPoints: builderVestingAssignments.unvestedPoints,
      lastVestingCalculation: builderVestingAssignments.lastVestingCalculation,
      isActive: builderVestingAssignments.isActive,
      createdAt: builderVestingAssignments.createdAt
    })
      .from(builderVestingAssignments)
      .leftJoin(builders, eq(builderVestingAssignments.builderId, builders.id))
      .leftJoin(vestingSchedules, eq(builderVestingAssignments.vestingScheduleId, vestingSchedules.id));

    if (builderId) {
      query = query.where(eq(builderVestingAssignments.builderId, builderId));
    }

    return await query.orderBy(desc(builderVestingAssignments.createdAt));
  }

  async createBuilderVestingAssignment(assignment: InsertBuilderVestingAssignment): Promise<BuilderVestingAssignment> {
    const [newAssignment] = await db.insert(builderVestingAssignments).values({
      ...assignment,
      unvestedPoints: assignment.totalPointsAllocated
    }).returning();
    return newAssignment;
  }

  async updateVestingCalculation(assignmentId: number): Promise<void> {
    const [assignment] = await db
      .select({
        id: builderVestingAssignments.id,
        builderId: builderVestingAssignments.builderId,
        startDate: builderVestingAssignments.startDate,
        totalPointsAllocated: builderVestingAssignments.totalPointsAllocated,
        vestedPoints: builderVestingAssignments.vestedPoints,
        scheduleId: builderVestingAssignments.vestingScheduleId,
        vestingType: vestingSchedules.vestingType,
        cliffPeriodMonths: vestingSchedules.cliffPeriodMonths,
        totalVestingMonths: vestingSchedules.totalVestingMonths,
        vestingPercentage: vestingSchedules.vestingPercentage
      })
      .from(builderVestingAssignments)
      .leftJoin(vestingSchedules, eq(builderVestingAssignments.vestingScheduleId, vestingSchedules.id))
      .where(eq(builderVestingAssignments.id, assignmentId));

    if (!assignment) return;

    const now = new Date();
    const startDate = new Date(assignment.startDate);
    const monthsElapsed = this.calculateMonthsBetween(startDate, now);
    
    let newVestedPoints = 0;
    const totalPoints = parseFloat(assignment.totalPointsAllocated);
    const vestingPercentage = parseFloat(assignment.vestingPercentage) / 100;

    // Calculate vested points based on vesting type
    if (assignment.vestingType === 'cliff') {
      // Cliff vesting - all or nothing after cliff period
      if (monthsElapsed >= (assignment.cliffPeriodMonths || 0)) {
        newVestedPoints = totalPoints * vestingPercentage;
      }
    } else if (assignment.vestingType === 'linear') {
      // Linear vesting - gradual over time after cliff
      if (monthsElapsed >= (assignment.cliffPeriodMonths || 0)) {
        const vestingMonthsElapsed = monthsElapsed - (assignment.cliffPeriodMonths || 0);
        const vestingRatio = Math.min(vestingMonthsElapsed / assignment.totalVestingMonths, 1);
        newVestedPoints = totalPoints * vestingPercentage * vestingRatio;
      }
    }

    const newUnvestedPoints = totalPoints - newVestedPoints;

    await db
      .update(builderVestingAssignments)
      .set({
        vestedPoints: newVestedPoints.toString(),
        unvestedPoints: newUnvestedPoints.toString(),
        lastVestingCalculation: now,
        updatedAt: now
      })
      .where(eq(builderVestingAssignments.id, assignmentId));
  }

  async processAllVestingSchedules(): Promise<void> {
    const activeAssignments = await db
      .select({ id: builderVestingAssignments.id })
      .from(builderVestingAssignments)
      .where(eq(builderVestingAssignments.isActive, true));

    for (const assignment of activeAssignments) {
      await this.updateVestingCalculation(assignment.id);
    }
  }

  private calculateMonthsBetween(startDate: Date, endDate: Date): number {
    const yearDiff = endDate.getFullYear() - startDate.getFullYear();
    const monthDiff = endDate.getMonth() - startDate.getMonth();
    return yearDiff * 12 + monthDiff;
  }

  // Builder Equity Dashboard implementation methods
  async getBuilderEquityData(builderId: number): Promise<any> {
    // Get builder points summary
    const [pointsSummary] = await db
      .select()
      .from(builderPointsSummary)
      .where(eq(builderPointsSummary.builderId, builderId));

    // Get vesting assignments
    const vestingAssignments = await db
      .select({
        totalAllocated: builderVestingAssignments.totalPointsAllocated,
        vested: builderVestingAssignments.vestedPoints,
        unvested: builderVestingAssignments.unvestedPoints,
        nextVestingDate: builderVestingAssignments.startDate,
        scheduleType: vestingSchedules.vestingType,
        totalVestingMonths: vestingSchedules.totalVestingMonths
      })
      .from(builderVestingAssignments)
      .leftJoin(vestingSchedules, eq(builderVestingAssignments.vestingScheduleId, vestingSchedules.id))
      .where(and(
        eq(builderVestingAssignments.builderId, builderId),
        eq(builderVestingAssignments.isActive, true)
      ));

    // Calculate totals from vesting assignments
    const totalVested = vestingAssignments.reduce((sum, v) => sum + parseFloat(v.vested), 0);
    const totalUnvested = vestingAssignments.reduce((sum, v) => sum + parseFloat(v.unvested), 0);

    // Get monthly earnings (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyEarnings = await db
      .select({
        month: sql`DATE_TRUNC('month', ${builderPoints.createdAt})`,
        points: sql`SUM(${builderPoints.points})`,
      })
      .from(builderPoints)
      .where(
        and(
          eq(builderPoints.builderId, builderId),
          sql`${builderPoints.createdAt} >= ${sixMonthsAgo}`
        )
      )
      .groupBy(sql`DATE_TRUNC('month', ${builderPoints.createdAt})`)
      .orderBy(sql`DATE_TRUNC('month', ${builderPoints.createdAt})`);

    // Format monthly earnings for chart
    const formattedEarnings = monthlyEarnings.map(earning => ({
      month: new Date(earning.month).toLocaleDateString('en-US', { month: 'short' }),
      points: parseFloat(earning.points),
      value: parseFloat(earning.points) * 10 // Point value
    }));

    // Mock company valuation and point value for now
    const companyValuation = 10000000; // $10M
    const pointValue = 10.00;
    const totalPoints = totalVested + totalUnvested;
    const equityPercentage = (totalPoints / 1000000) * 100; // Assuming 1M total points outstanding

    // Calculate next vesting date
    let nextVestingDate = null;
    if (vestingAssignments.length > 0) {
      const assignment = vestingAssignments[0];
      const startDate = new Date(assignment.nextVestingDate);
      const monthsToAdd = assignment.totalVestingMonths || 48;
      nextVestingDate = new Date(startDate);
      nextVestingDate.setMonth(nextVestingDate.getMonth() + monthsToAdd);
    }

    return {
      balance: {
        totalPoints,
        vestedPoints: totalVested,
        unvestedPoints: totalUnvested,
        lockedPoints: 0,
        equityPercentage: equityPercentage / 100,
        vestedEquityPercentage: (totalVested / 1000000) * 100 / 100
      },
      companyValuation,
      pointValue,
      nextVestingDate: nextVestingDate?.toISOString(),
      monthlyEarnings: formattedEarnings
    };
  }

  async getBuilderPointsHistory(builderId: number): Promise<any[]> {
    return await db
      .select({
        id: builderPoints.id,
        points: builderPoints.points,
        pointType: builderPoints.pointType,
        description: builderPoints.description,
        createdAt: builderPoints.createdAt,
        status: builderPoints.status
      })
      .from(builderPoints)
      .where(eq(builderPoints.builderId, builderId))
      .orderBy(desc(builderPoints.createdAt))
      .limit(50);
  }

  async getBuilderVestingAssignments(builderId: number): Promise<any[]> {
    return await db
      .select({
        id: builderVestingAssignments.id,
        scheduleName: vestingSchedules.scheduleName,
        vestingType: vestingSchedules.vestingType,
        startDate: builderVestingAssignments.startDate,
        totalPointsAllocated: builderVestingAssignments.totalPointsAllocated,
        vestedPoints: builderVestingAssignments.vestedPoints,
        unvestedPoints: builderVestingAssignments.unvestedPoints,
        lastVestingCalculation: builderVestingAssignments.lastVestingCalculation,
        isActive: builderVestingAssignments.isActive
      })
      .from(builderVestingAssignments)
      .leftJoin(vestingSchedules, eq(builderVestingAssignments.vestingScheduleId, vestingSchedules.id))
      .where(eq(builderVestingAssignments.builderId, builderId))
      .orderBy(desc(builderVestingAssignments.createdAt));
  }

  async getBuilderDividendHistory(builderId: number): Promise<any[]> {
    // For now, return mock data as dividend system isn't implemented yet
    // In production, this would query actual dividend distribution records
    return [
      {
        date: '2025-06-30',
        pointsHeld: 6500,
        grossAmount: 650,
        taxWithheld: 162.50,
        netAmount: 487.50
      },
      {
        date: '2025-03-31',
        pointsHeld: 5000,
        grossAmount: 500,
        taxWithheld: 125,
        netAmount: 375
      }
    ];
  }

  async createBuybackRequest(builderId: number, points: number): Promise<any> {
    // In production, this would create a buyback request record
    // For now, we'll create a points transaction record for tracking
    const [transaction] = await db
      .insert(builderPoints)
      .values({
        builderId,
        points: -points, // Negative points for buyback
        pointType: 'buyback_request',
        description: `Buyback request for ${points} points`,
        status: 'pending',
        referenceTable: 'buyback_requests',
        referenceId: Date.now().toString()
      })
      .returning();

    return transaction;
  }

  // Order messages with photo uploads
  async createMessage(message: InsertMessage): Promise<Message> {
    const [newMessage] = await db
      .insert(messages)
      .values({
        ...message,
        createdAt: new Date(),
      })
      .returning();
    return newMessage;
  }

  async getMessagesByOrderId(orderId: string): Promise<Message[]> {
    return await db
      .select()
      .from(messages)
      .where(eq(messages.orderId, orderId))
      .orderBy(messages.createdAt);
  }

  async markMessagesAsRead(orderId: string, userId: string): Promise<void> {
    await db
      .update(messages)
      .set({ isRead: true })
      .where(
        and(
          eq(messages.orderId, orderId),
          ne(messages.senderId, userId)
        )
      );
  }

  async getUnreadMessageCount(userId: string): Promise<number> {
    // Get user's orders where they are buyer or builder
    const userOrders = await db
      .select({ id: orders.id })
      .from(orders)
      .where(
        or(
          eq(orders.buyerId, userId),
          exists(
            db.select()
              .from(builders)
              .where(
                and(
                  eq(builders.userId, userId),
                  eq(builders.id, orders.builderId)
                )
              )
          )
        )
      );

    const orderIds = userOrders.map(order => order.id);
    
    if (orderIds.length === 0) return 0;

    const unreadMessages = await db
      .select({ count: sql<number>`count(*)` })
      .from(messages)
      .where(
        and(
          sql`${messages.orderId} = ANY(${orderIds})`,
          ne(messages.senderId, userId),
          eq(messages.isRead, false)
        )
      );

    return unreadMessages[0]?.count || 0;
  }

  // Metrics-based rating system
  async calculateMetricsBasedRating(orderId: string): Promise<void> {
    const order = await this.getOrder(orderId);
    if (!order || order.status !== 'completed') return;

    // Calculate on-time delivery score
    const onTimeScore = this.calculateOnTimeDeliveryScore(order);
    
    // Calculate price accuracy score
    const priceScore = this.calculatePriceAccuracyScore(order);
    
    // Calculate design accuracy score (would involve AI analysis in production)
    const designScore = 4.2; // Placeholder for AI analysis
    
    // Calculate communication score based on response times
    const commScore = await this.calculateCommunicationScore(orderId);
    
    // Calculate overall rating
    const overallRating = (onTimeScore + priceScore + designScore + commScore) / 4;

    // Create or update review
    await db
      .insert(reviews)
      .values({
        orderId,
        builderId: order.builderId!,
        buyerId: order.buyerId,
        onTimeDeliveryScore: onTimeScore.toString(),
        priceAccuracyScore: priceScore.toString(),
        designAccuracyScore: designScore.toString(),
        communicationScore: commScore.toString(),
        overallRating: overallRating.toString(),
        createdAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [reviews.orderId],
        set: {
          onTimeDeliveryScore: onTimeScore.toString(),
          priceAccuracyScore: priceScore.toString(),
          designAccuracyScore: designScore.toString(),
          communicationScore: commScore.toString(),
          overallRating: overallRating.toString(),
        },
      });
  }

  private calculateOnTimeDeliveryScore(order: Order): number {
    if (!order.estimatedCompletion || !order.actualCompletion) return 3.0;
    
    const estimated = new Date(order.estimatedCompletion);
    const actual = new Date(order.actualCompletion);
    const daysDiff = Math.floor((actual.getTime() - estimated.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysDiff <= 0) return 5.0; // Early or on time
    if (daysDiff <= 3) return 4.5; // Within 3 days
    if (daysDiff <= 7) return 4.0; // Within a week
    if (daysDiff <= 14) return 3.0; // Within 2 weeks
    return 2.0; // More than 2 weeks late
  }

  private calculatePriceAccuracyScore(order: Order): number {
    if (!order.quotedPrice || !order.finalPrice) return 3.0;
    
    const quoted = parseFloat(order.quotedPrice);
    const final = parseFloat(order.finalPrice);
    const percentDiff = Math.abs(final - quoted) / quoted * 100;
    
    if (percentDiff <= 5) return 5.0; // Within 5%
    if (percentDiff <= 10) return 4.5; // Within 10%
    if (percentDiff <= 15) return 4.0; // Within 15%
    if (percentDiff <= 25) return 3.0; // Within 25%
    return 2.0; // More than 25% difference
  }

  private async calculateCommunicationScore(orderId: string): Promise<number> {
    // Analyze message response times and frequency
    const orderMessages = await this.getMessagesByOrderId(orderId);
    
    if (orderMessages.length === 0) return 3.0;
    
    // Simple heuristic: more messages = better communication
    // In production, this would analyze response times, message quality, etc.
    if (orderMessages.length >= 10) return 5.0;
    if (orderMessages.length >= 5) return 4.0;
    if (orderMessages.length >= 3) return 3.5;
    return 3.0;
  }

  async createMetricsReview(review: Partial<Review>): Promise<Review> {
    const [newReview] = await db
      .insert(reviews)
      .values({
        ...review,
        createdAt: new Date(),
      })
      .returning();
    return newReview;
  }

  async getBuilderRatings(builderId: number): Promise<any> {
    const ratings = await db
      .select()
      .from(reviews)
      .where(eq(reviews.builderId, builderId));

    if (ratings.length === 0) {
      return {
        overallRating: 0,
        totalReviews: 0,
        onTimeDeliveryAvg: 0,
        priceAccuracyAvg: 0,
        designAccuracyAvg: 0,
        communicationAvg: 0,
        recommendationRate: 0,
      };
    }

    const totals = ratings.reduce((acc, rating) => {
      return {
        onTime: acc.onTime + (parseFloat(rating.onTimeDeliveryScore || '0')),
        price: acc.price + (parseFloat(rating.priceAccuracyScore || '0')),
        design: acc.design + (parseFloat(rating.designAccuracyScore || '0')),
        comm: acc.comm + (parseFloat(rating.communicationScore || '0')),
        overall: acc.overall + (parseFloat(rating.overallRating || '0')),
        recommend: acc.recommend + (rating.wouldRecommend ? 1 : 0),
      };
    }, { onTime: 0, price: 0, design: 0, comm: 0, overall: 0, recommend: 0 });

    const count = ratings.length;
    
    return {
      overallRating: totals.overall / count,
      totalReviews: count,
      onTimeDeliveryAvg: totals.onTime / count,
      priceAccuracyAvg: totals.price / count,
      designAccuracyAvg: totals.design / count,
      communicationAvg: totals.comm / count,
      recommendationRate: (totals.recommend / count) * 100,
    };
  }

  // Feature flag operations
  async getFeatureFlags(): Promise<FeatureFlag[]> {
    return await db.select().from(featureFlags).orderBy(asc(featureFlags.name));
  }

  async getFeatureFlag(key: string): Promise<FeatureFlag | undefined> {
    const [flag] = await db.select().from(featureFlags).where(eq(featureFlags.key, key));
    return flag;
  }

  async updateFeatureFlag(key: string, enabled: boolean, updatedBy?: number): Promise<FeatureFlag> {
    const [flag] = await db
      .update(featureFlags)
      .set({ 
        enabled,
        updatedBy,
        updatedAt: new Date()
      })
      .where(eq(featureFlags.key, key))
      .returning();
    return flag;
  }

  // Makerspace verification operations
  async createMakerspaceVerification(verification: InsertMakerspaceVerification): Promise<MakerspaceVerification> {
    const [newVerification] = await db
      .insert(makerspaceVerifications)
      .values(verification)
      .returning();
    return newVerification;
  }

  async getMakerspaceVerification(id: number): Promise<MakerspaceVerification | undefined> {
    const [verification] = await db
      .select()
      .from(makerspaceVerifications)
      .where(eq(makerspaceVerifications.id, id));
    return verification;
  }

  async getMakerspaceVerificationByUserId(userId: string): Promise<MakerspaceVerification | undefined> {
    const [verification] = await db
      .select()
      .from(makerspaceVerifications)
      .where(eq(makerspaceVerifications.userId, userId));
    return verification;
  }

  async updateMakerspaceVerification(id: number, updates: Partial<InsertMakerspaceVerification>): Promise<MakerspaceVerification> {
    const [updatedVerification] = await db
      .update(makerspaceVerifications)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(makerspaceVerifications.id, id))
      .returning();
    return updatedVerification;
  }

  // Admin task operations
  async createAdminTask(task: InsertAdminTask): Promise<AdminTask> {
    const [newTask] = await db
      .insert(adminTasks)
      .values(task)
      .returning();
    return newTask;
  }

  // User operations extensions
  async getUserByAuth0Id(auth0Id: string): Promise<User | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.auth0Id, auth0Id));
    return user;
  }

  async updateUserType(auth0Id: string, userType: string): Promise<User> {
    const [updatedUser] = await db
      .update(users)
      .set({ userType, updatedAt: new Date() })
      .where(eq(users.auth0Id, auth0Id))
      .returning();
    return updatedUser;
  }
  // Builder verification workflow methods
  async createBuilderApplication(application: InsertBuilderApplication): Promise<BuilderApplication> {
    const [result] = await db.insert(verificationApplications).values(application).returning();
    return result;
  }

  async createApplicationPortfolio(portfolio: InsertApplicationPortfolio): Promise<ApplicationPortfolio> {
    const [result] = await db.insert(applicationPortfolio).values(portfolio).returning();
    return result;
  }

  async createApplicationReferral(referral: InsertApplicationReferral): Promise<ApplicationReferral> {
    const [result] = await db.insert(applicationReferrals).values(referral).returning();
    return result;
  }

  async getBuilderApplicationByUser(userId: string): Promise<BuilderApplication | null> {
    const [result] = await db
      .select()
      .from(verificationApplications)
      .where(eq(verificationApplications.userId, parseInt(userId)))
      .orderBy(desc(verificationApplications.createdAt))
      .limit(1);
    
    return result || null;
  }

  async getBuilderApplications(status?: string): Promise<BuilderApplication[]> {
    const query = db.select().from(verificationApplications);
    
    if (status) {
      query.where(eq(verificationApplications.status, status));
    }
    
    return query.orderBy(desc(verificationApplications.createdAt));
  }

  async getBuilderApplicationWithDetails(applicationId: number): Promise<(BuilderApplication & {
    portfolioItems: ApplicationPortfolio[];
    referrals: ApplicationReferral[];
  }) | null> {
    const [application] = await db
      .select()
      .from(verificationApplications)
      .where(eq(verificationApplications.id, applicationId));

    if (!application) {
      return null;
    }

    const portfolioItems = await db
      .select()
      .from(applicationPortfolio)
      .where(eq(applicationPortfolio.applicationId, applicationId))
      .orderBy(desc(applicationPortfolio.createdAt));

    const referrals = await db
      .select()
      .from(applicationReferrals)
      .where(eq(applicationReferrals.applicationId, applicationId))
      .orderBy(desc(applicationReferrals.createdAt));

    return {
      ...application,
      portfolioItems,
      referrals,
    };
  }

  async reviewBuilderApplication(
    applicationId: number,
    status: string,
    adminReviewerId: string,
    adminNotes?: string,
    rejectionReason?: string
  ): Promise<BuilderApplication> {
    const [result] = await db
      .update(verificationApplications)
      .set({
        status,
        adminReviewerId: parseInt(adminReviewerId),
        adminNotes,
        rejectionReason,
        reviewedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(verificationApplications.id, applicationId))
      .returning();

    return result;
  }

  async createBuilderFromApplication(applicationId: number): Promise<Builder> {
    const application = await this.getBuilderApplicationWithDetails(applicationId);
    
    if (!application) {
      throw new Error("Application not found");
    }

    // Create builder profile from application data
    const [builder] = await db.insert(builders).values({
      userId: application.userId.toString(),
      businessName: application.businessName,
      bio: application.bio,
      specialties: application.specialties,
      location: application.location,
      zipCode: application.zipCode,
      businessPhone: application.businessPhone,
      businessAddress: application.businessAddress,
      websiteUrl: application.websiteUrl,
      instagramUrl: application.instagramUrl,
      tiktokUrl: application.tiktokUrl,
      foundedYear: application.foundedYear,
      hourlyRate: application.hourlyRate,
      maturity: application.maturity,
      status: "verified", // Mark as verified since they passed the verification process
      isActive: true,
    }).returning();

    // Create portfolio items from application portfolio
    if (application.portfolioItems.length > 0) {
      const portfolioData = application.portfolioItems.map(item => ({
        builderId: builder.id,
        title: item.title,
        description: item.description,
        imageUrl: item.imageUrl,
        category: item.category,
        materials: item.materials,
        completionDate: item.completionDate,
        clientLocation: item.clientLocation,
        approximatePrice: item.approximatePrice,
        timeToComplete: item.timeToComplete,
        specialTechniques: item.specialTechniques,
      }));

      await db.insert(portfolioItems).values(portfolioData);
    }

    return builder;
  }

  async verifyApplicationReferral(
    referralId: number,
    verified: boolean,
    verificationNotes?: string
  ): Promise<ApplicationReferral> {
    const [result] = await db
      .update(applicationReferrals)
      .set({
        verified,
        verificationNotes,
        verifiedAt: verified ? new Date() : null,
        contactAttempted: true,
        contactedAt: new Date(),
      })
      .where(eq(applicationReferrals.id, referralId))
      .returning();

    return result;
  }
}

export const storage = new DatabaseStorage();
