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
  verificationApplications,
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
  // Makerspace verification imports
  makerspaceVerifications,
  // Admin system imports
  adminTasks,
  adminAccounts,
  adminSessions,
  adminActivityLog,
  siteUsageLog,
  usageAnalytics,
  builderJournal,
  pieces,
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
  type MarketplaceListing,
  type InsertMarketplaceListing,
  type MarketplaceInquiry,
  type InsertMarketplaceInquiry,
  type MarketplaceTransaction,
  type InsertMarketplaceTransaction,
  type MarketplaceMessage,
  type BuilderNotification,
  type InsertBuilderNotification,
  type PointsConfiguration,
  type PointsRewards,
  type PointsRedemptions,
  type BuilderVotes,
  type BuilderVoteResponses,
  type VestingSchedule,
  type InsertVestingSchedule,
  type BuilderVestingAssignment,
  type InsertBuilderVestingAssignment,
  type FeatureFlag,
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
  type MakerspaceVerification,
  type InsertMakerspaceVerification,
  type AdminTask,
  type InsertAdminTask,
  type AdminAccount,
  type InsertAdminAccount,
  type AdminActivityLog,
  type InsertAdminActivityLog,
  type SiteUsageLog,
  type InsertSiteUsageLog,
  type UsageAnalytics,
  type InsertUsageAnalytics,
  type InsertPointsRedemptions,
  type InsertBuilderVoteResponses,
  type BuilderJournal,
  type InsertBuilderJournal,
  type Piece,
  type InsertPiece,
} from "@shared/schema";
import { db } from "./db";
import { eq, or, and, desc, sql, asc, ne, isNull } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { pool } from "./db";
import { randomUUID } from "node:crypto";

// Derived types for tables without explicit export
type BuiltHub = typeof builtHubs.$inferSelect;
type DesignAnalysis = typeof designAnalyses.$inferSelect;
type AlternativeOption = typeof alternativeOptions.$inferSelect;
type TradeoffAnalysis = typeof tradeoffAnalyses.$inferSelect;
type BuilderIdVerification = typeof builderIdVerification.$inferSelect;
type BuilderPoints = typeof builderPoints.$inferSelect;
type BuilderPointsSummary = typeof builderPointsSummary.$inferSelect;
type FurnitureRating = typeof furnitureRatings.$inferSelect;

const PostgresSessionStore = connectPg(session);

// The live users table predates the Drizzle users definition. Keep raw SQL
// scoped to the columns verified to exist, and never select or write legacy
// schema-only metadata such as auth0_id, is_admin, password, or
// stripe_subscription_id.
type StoredUserRow = {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  profileImageUrl: string | null;
  userType: string;
  stripeCustomerId: string | null;
  createdAt: Date | null;
  updatedAt: Date | null;
};

const USER_COLUMNS = `
  id,
  email,
  first_name AS "firstName",
  last_name AS "lastName",
  profile_image_url AS "profileImageUrl",
  user_type AS "userType",
  stripe_customer_id AS "stripeCustomerId",
  created_at AS "createdAt",
  updated_at AS "updatedAt"
`;

const USER_WRITABLE_COLUMNS: Record<string, string> = {
  email: "email",
  firstName: "first_name",
  lastName: "last_name",
  profileImageUrl: "profile_image_url",
  userType: "user_type",
  stripeCustomerId: "stripe_customer_id",
  createdAt: "created_at",
  updatedAt: "updated_at",
};

const USER_LEGACY_ONLY_FIELDS = new Set([
  "auth0Id",
  "stripeSubscriptionId",
  "isAdmin",
  "password",
]);

function asUser(row: StoredUserRow | undefined): User | undefined {
  // User is retained as the public compatibility type, although its declared
  // id type and legacy-only optional properties do not reflect this table.
  return row as unknown as User | undefined;
}

function asOrder(row: Record<string, any>): Order {
  // Raw reads preserve VARCHAR buyer IDs; the legacy Drizzle integer decoder
  // otherwise converts Auth0 subjects to NaN even when query parameters are valid.
  return Object.fromEntries(Object.entries(row).map(([key, value]) => [
    key.replace(/_([a-z])/g, (_match, letter) => letter.toUpperCase()), value,
  ])) as Order;
}

function normalizeUserId(value: unknown, field: string): string | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value === "string" && value.length > 0) return value;
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  throw new Error(`${field} must be a non-empty string or finite number`);
}

function requestedUserId(data: Record<string, any>): string | undefined {
  const id = normalizeUserId(data.id, "id");
  const auth0Id = normalizeUserId(data.auth0Id, "auth0Id");
  if (id !== undefined && auth0Id !== undefined && id !== auth0Id) {
    throw new Error("id and auth0Id must match; user IDs cannot be changed");
  }
  // Auth0 subjects are stored directly as the legacy users.id value.
  return auth0Id ?? id;
}

function validateUserData(data: Record<string, any>): void {
  const unsupported = Object.keys(data).filter((key) =>
    data[key] !== undefined &&
    !Object.hasOwn(USER_WRITABLE_COLUMNS, key) &&
    key !== "id" &&
    // Auth0 passes this legacy value as null; it is intentionally not stored.
    !(key === "stripeSubscriptionId" && data[key] === null) &&
    !USER_LEGACY_ONLY_FIELDS.has(key)
  );
  if (unsupported.length > 0) {
    throw new Error(`Unsupported users field(s): ${unsupported.join(", ")}`);
  }

  const nonNullLegacyFields = Array.from(USER_LEGACY_ONLY_FIELDS).filter(
    (key) => data[key] !== undefined && data[key] !== null
  );
  if (nonNullLegacyFields.some((key) => key !== "auth0Id")) {
    throw new Error(
      `The live users table does not store: ${nonNullLegacyFields
        .filter((key) => key !== "auth0Id")
        .join(", ")}`
    );
  }
}

function assertUserIdUnchanged(currentId: string, data: Record<string, any>): void {
  const requestedId = requestedUserId(data);
  if (requestedId !== undefined && requestedId !== currentId) {
    throw new Error("User ID cannot be changed; this may break existing foreign keys");
  }
}

function writableUserValues(data: Record<string, any>) {
  return Object.entries(USER_WRITABLE_COLUMNS)
    .filter(([property]) => data[property] !== undefined)
    .map(([property, column]) => ({ column, value: data[property] }));
}

export class DatabaseStorage {
  sessionStore: session.Store;

  constructor() {
    this.sessionStore = new PostgresSessionStore({
      pool,
      createTableIfMissing: true,
    });
  }

  // User methods
  async getUser(id: number | string): Promise<User | undefined> {
    const { rows } = await pool.query(
      `SELECT ${USER_COLUMNS} FROM users WHERE id = $1 LIMIT 1`,
      [String(id)]
    );
    return asUser(rows[0] as StoredUserRow | undefined);
  }

  async getUserById(id: number | string): Promise<User | undefined> {
    return this.getUser(id);
  }

  async getUserByAuth0Id(auth0Id: string): Promise<User | undefined> {
    return this.getUser(auth0Id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const { rows } = await pool.query(
      `SELECT ${USER_COLUMNS} FROM users WHERE email = $1 LIMIT 1`,
      [email]
    );
    return asUser(rows[0] as StoredUserRow | undefined);
  }

  async createUser(insertUser: any): Promise<User> {
    validateUserData(insertUser);
    const email = insertUser.email;
    if (typeof email !== "string" || email.length === 0) {
      throw new Error("email is required to create a user");
    }

    const id = requestedUserId(insertUser) ?? randomUUID();
    const values = [{ column: "id", value: id }, ...writableUserValues(insertUser)];
    const columns = values.map(({ column }) => column).join(", ");
    const placeholders = values.map((_, index) => `$${index + 1}`).join(", ");
    const { rows } = await pool.query(
      `INSERT INTO users (${columns}) VALUES (${placeholders}) RETURNING ${USER_COLUMNS}`,
      values.map(({ value }) => value)
    );
    const user = asUser(rows[0] as StoredUserRow | undefined);
    if (!user) throw new Error("Creating the user did not return a row");
    return user;
  }

  async upsertUser(userData: any): Promise<User> {
    const existing = userData.email ? await this.getUserByEmail(userData.email) : undefined;
    if (existing) {
      validateUserData(userData);
      assertUserIdUnchanged(String(existing.id), userData);
      return this.updateUser(String(existing.id), userData);
    }
    return this.createUser(userData);
  }

  async updateUser(id: number | string, update: Partial<User>): Promise<User> {
    const data = update as Record<string, any>;
    validateUserData(data);
    const currentId = String(id);
    assertUserIdUnchanged(currentId, data);

    const values = writableUserValues(data);
    if (data.updatedAt === undefined) {
      values.push({ column: "updated_at", value: new Date() });
    }
    const assignments = values.map(
      ({ column }, index) => `${column} = $${index + 1}`
    );
    const { rows } = await pool.query(
      `UPDATE users SET ${assignments.join(", ")} WHERE id = $${values.length + 1} RETURNING ${USER_COLUMNS}`,
      [...values.map(({ value }) => value), currentId]
    );
    const user = asUser(rows[0] as StoredUserRow | undefined);
    if (!user) throw new Error("Cannot update user: no user exists with this ID");
    return user;
  }

  async updateUserType(userId: number | string, userType: string): Promise<User> {
    return this.updateUser(userId, { userType, updatedAt: new Date() });
  }

  // Builder methods
  async getBuilder(id: number): Promise<Builder | undefined> {
    const [builder] = await db.select().from(builders).where(eq(builders.id, id));
    return builder;
  }

  async getBuilders(filters?: Record<string, any>): Promise<Builder[]> {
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

  async searchBuilders(filters: Record<string, any>): Promise<Builder[]> {
    return await db.select().from(builders).where(eq(builders.isActive, true));
  }

  async getAvailableProfiles(): Promise<Builder[]> {
    return await db.select().from(builders).where(and(eq(builders.isActive, true), isNull(builders.userId)));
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
    const { rows } = await pool.query("SELECT * FROM orders WHERE id = $1", [id]);
    return rows[0] ? asOrder(rows[0]) : undefined;
  }

  async getOrders(): Promise<Order[]> {
    const { rows } = await pool.query("SELECT * FROM orders ORDER BY created_at DESC");
    return rows.map(asOrder);
  }

  async getOrdersByUser(userId: string): Promise<Order[]> {
    const { rows } = await pool.query("SELECT * FROM orders WHERE buyer_id = $1 ORDER BY created_at DESC", [String(userId)]);
    return rows.map(asOrder);
  }

  async getOrdersForBuilder(builderId: number): Promise<Order[]> {
    const { rows } = await pool.query("SELECT * FROM orders WHERE builder_id = $1 ORDER BY created_at DESC", [builderId]);
    return rows.map(asOrder);
  }

  async listOrdersByBuyer(buyerId: number | string): Promise<Order[]> {
    return this.getOrdersByUser(String(buyerId));
  }

  async listOrdersByBuilder(builderId: number): Promise<Order[]> {
    return this.getOrdersForBuilder(builderId);
  }

  async createOrder(insertOrder: InsertOrder): Promise<Order> {
    const query = db.insert(orders).values(insertOrder as any).returning().toSQL();
    const { rows } = await pool.query(query.sql, query.params);
    return asOrder(rows[0]);
  }

  async updateOrder(id: string, update: Partial<Order>): Promise<Order> {
    const query = db.update(orders).set({ ...update, updatedAt: new Date() }).where(eq(orders.id, id)).returning().toSQL();
    const { rows } = await pool.query(query.sql, query.params);
    return asOrder(rows[0]);
  }

  async updateOrderStatus(id: string, status: string): Promise<Order> {
    return this.updateOrder(id, { status });
  }

  async updateOrderProgress(orderId: string, progress: number, milestone?: string): Promise<Order> {
    const update: any = { updatedAt: new Date() };
    if (milestone) update.status = milestone;
    return this.updateOrder(orderId, update);
  }

  async getPendingOrdersForRegion(location: string | null): Promise<Order[]> {
    return await db.select().from(orders)
      .where(eq(orders.status, 'pending'))
      .orderBy(desc(orders.createdAt));
  }

  // Portfolio methods
  async getPortfolioItem(id: number): Promise<PortfolioItem | undefined> {
    const [item] = await db.select().from(portfolioItems).where(eq(portfolioItems.id, id));
    return item;
  }

  async getPortfolioItems(builderId?: number): Promise<PortfolioItem[]> {
    if (builderId !== undefined) {
      return await db.select().from(portfolioItems).where(eq(portfolioItems.builderId, builderId));
    }
    return await db.select().from(portfolioItems);
  }

  async getAllPortfolioItems(): Promise<PortfolioItem[]> {
    return await db.select().from(portfolioItems);
  }

  async listPortfolioByBuilder(builderId: number): Promise<PortfolioItem[]> {
    return await db.select().from(portfolioItems).where(eq(portfolioItems.builderId, builderId));
  }

  async createPortfolioItem(data: any): Promise<PortfolioItem> {
    const [item] = await db.insert(portfolioItems).values(data).returning();
    return item;
  }

  async deletePortfolioItem(id: number): Promise<void> {
    await db.delete(portfolioItems).where(eq(portfolioItems.id, id));
  }

  // Message methods
  async getMessagesByOrderId(orderId: string): Promise<Message[]> {
    return await db.select().from(messages).where(eq(messages.orderId, orderId)).orderBy(asc(messages.createdAt));
  }

  async getMessages(orderId: string): Promise<Message[]> {
    return await db.select().from(messages).where(eq(messages.orderId, orderId)).orderBy(asc(messages.createdAt));
  }

  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const [message] = await db.insert(messages).values(insertMessage).returning();
    return message;
  }

  async markMessagesAsRead(orderId: string, userId: string): Promise<void> {
    await db.update(messages).set({ isRead: true })
      .where(and(eq(messages.orderId, orderId), ne(messages.senderId, userId)));
  }

  async getUnreadMessageCount(userId: string): Promise<number> {
    const result = await db.select({ count: sql<number>`count(*)` }).from(messages)
      .where(and(eq(messages.isRead, false), ne(messages.senderId, userId)));
    return Number(result[0]?.count ?? 0);
  }

  // Order updates
  async getOrderUpdates(orderId: string): Promise<OrderUpdate[]> {
    return await db.select().from(orderUpdates).where(eq(orderUpdates.orderId, orderId)).orderBy(asc(orderUpdates.createdAt));
  }

  async createOrderUpdate(data: InsertOrderUpdate): Promise<OrderUpdate> {
    const [update] = await db.insert(orderUpdates).values(data).returning();
    return update;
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

  async updateBuilderNotification(id: number, updates: Partial<BuilderNotification>): Promise<BuilderNotification> {
    const [notif] = await db.update(builderNotifications).set(updates).where(eq(builderNotifications.id, id)).returning();
    return notif;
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

  // Marketplace inquiry methods
  async getMarketplaceInquiriesForUser(userId: string, type: 'buyer' | 'seller'): Promise<MarketplaceInquiry[]> {
    if (type === 'buyer') {
      return await db.select().from(marketplaceInquiries).where(eq(marketplaceInquiries.buyerId, userId)).orderBy(desc(marketplaceInquiries.createdAt));
    }
    return await db.select().from(marketplaceInquiries).where(eq(marketplaceInquiries.sellerId, userId)).orderBy(desc(marketplaceInquiries.createdAt));
  }

  async getMarketplaceInquiriesForListing(listingId: number): Promise<MarketplaceInquiry[]> {
    return await db.select().from(marketplaceInquiries).where(eq(marketplaceInquiries.listingId, listingId)).orderBy(desc(marketplaceInquiries.createdAt));
  }

  async getMarketplaceInquiry(id: number): Promise<MarketplaceInquiry | undefined> {
    const [inquiry] = await db.select().from(marketplaceInquiries).where(eq(marketplaceInquiries.id, id));
    return inquiry;
  }

  async createMarketplaceInquiry(data: InsertMarketplaceInquiry): Promise<MarketplaceInquiry> {
    const [inquiry] = await db.insert(marketplaceInquiries).values(data).returning();
    return inquiry;
  }

  async updateMarketplaceInquiry(id: number, data: Partial<MarketplaceInquiry>): Promise<MarketplaceInquiry> {
    const [inquiry] = await db.update(marketplaceInquiries).set(data).where(eq(marketplaceInquiries.id, id)).returning();
    return inquiry;
  }

  async getMarketplaceMessages(inquiryId: number): Promise<MarketplaceMessage[]> {
    return await db.select().from(marketplaceMessages).where(eq(marketplaceMessages.inquiryId, inquiryId)).orderBy(asc(marketplaceMessages.createdAt));
  }

  async createMarketplaceMessage(data: any): Promise<MarketplaceMessage> {
    const [msg] = await db.insert(marketplaceMessages).values(data).returning();
    return msg;
  }

  async getMarketplaceTransactionsByUser(userId: string, type: 'buyer' | 'seller'): Promise<MarketplaceTransaction[]> {
    if (type === 'buyer') {
      return await db.select().from(marketplaceTransactions).where(eq(marketplaceTransactions.buyerId, userId)).orderBy(desc(marketplaceTransactions.createdAt));
    }
    return await db.select().from(marketplaceTransactions).where(eq(marketplaceTransactions.sellerId, userId)).orderBy(desc(marketplaceTransactions.createdAt));
  }

  async createMarketplaceTransaction(data: InsertMarketplaceTransaction): Promise<MarketplaceTransaction> {
    const [tx] = await db.insert(marketplaceTransactions).values(data).returning();
    return tx;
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
      .select({
        review: reviews,
        buyer: {
          firstName: users.firstName,
          lastName: users.lastName,
          profileImageUrl: users.profileImageUrl,
        },
      })
      .from(reviews)
      .leftJoin(users, eq(reviews.buyerId, users.id))
      .where(eq(reviews.builderId, builderId))
      .orderBy(desc(reviews.createdAt));
    return rows.map((r) => ({ ...r.review, buyer: r.buyer }));
  }

  async getReviewsForBuilder(builderId: number): Promise<Review[]> {
    return await db.select().from(reviews).where(eq(reviews.builderId, builderId)).orderBy(desc(reviews.createdAt));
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

  // Makerspace verification methods
  async createMakerspaceVerification(data: InsertMakerspaceVerification): Promise<MakerspaceVerification> {
    const [v] = await db.insert(makerspaceVerifications).values(data).returning();
    return v;
  }

  async getMakerspaceVerification(id: number): Promise<MakerspaceVerification | undefined> {
    const [v] = await db.select().from(makerspaceVerifications).where(eq(makerspaceVerifications.id, id));
    return v;
  }

  async getMakerspaceVerificationByUserId(userId: string): Promise<MakerspaceVerification | undefined> {
    const [v] = await db.select().from(makerspaceVerifications).where(eq(makerspaceVerifications.userId, userId));
    return v;
  }

  async updateMakerspaceVerification(id: number, data: Partial<MakerspaceVerification>): Promise<MakerspaceVerification> {
    const [v] = await db.update(makerspaceVerifications).set({ ...data, updatedAt: new Date() }).where(eq(makerspaceVerifications.id, id)).returning();
    return v;
  }

  // Admin task methods
  async createAdminTask(data: InsertAdminTask): Promise<AdminTask> {
    const [task] = await db.insert(adminTasks).values(data).returning();
    return task;
  }

  // Builder application methods
  async createBuilderApplication(data: InsertBuilderApplication): Promise<BuilderApplication> {
    const [app] = await db.insert(verificationApplications).values(data).returning();
    return app;
  }

  async submitBuilderApplication(data: InsertBuilderApplication): Promise<BuilderApplication> {
    const [app] = await db.insert(verificationApplications).values(data).returning();
    return app;
  }

  async getBuilderApplicationByUser(userId: number): Promise<BuilderApplication | undefined> {
    const [app] = await db.select().from(verificationApplications).where(eq(verificationApplications.userId, userId)).orderBy(desc(verificationApplications.createdAt));
    return app;
  }

  async getBuilderApplications(status?: string): Promise<BuilderApplication[]> {
    if (status) {
      return await db.select().from(verificationApplications).where(eq(verificationApplications.status, status)).orderBy(desc(verificationApplications.createdAt));
    }
    return await db.select().from(verificationApplications).orderBy(desc(verificationApplications.createdAt));
  }

  async getBuilderApplicationWithDetails(applicationId: number): Promise<any> {
    const [app] = await db.select().from(verificationApplications).where(eq(verificationApplications.id, applicationId));
    if (!app) return null;
    const portfolio = await db.select().from(applicationPortfolio).where(eq(applicationPortfolio.applicationId, applicationId));
    const referrals = await db.select().from(applicationReferrals).where(eq(applicationReferrals.applicationId, applicationId));
    return { ...app, portfolio, referrals };
  }

  async reviewBuilderApplication(applicationId: number, data: any): Promise<BuilderApplication> {
    const [app] = await db.update(verificationApplications).set({ ...data, updatedAt: new Date() }).where(eq(verificationApplications.id, applicationId)).returning();
    return app;
  }

  async getPendingApplications(): Promise<BuilderApplication[]> {
    return await db.select().from(verificationApplications).where(eq(verificationApplications.status, 'pending')).orderBy(asc(verificationApplications.createdAt));
  }

  async approveApplication(applicationId: number, adminId: number): Promise<BuilderApplication> {
    const [app] = await db.update(verificationApplications).set({ status: 'approved', adminReviewerId: adminId, reviewedAt: new Date(), updatedAt: new Date() }).where(eq(verificationApplications.id, applicationId)).returning();
    return app;
  }

  async rejectApplication(applicationId: number, adminId: number, notes: string): Promise<BuilderApplication> {
    const [app] = await db.update(verificationApplications).set({ status: 'rejected', adminReviewerId: adminId, adminNotes: notes, reviewedAt: new Date(), updatedAt: new Date() }).where(eq(verificationApplications.id, applicationId)).returning();
    return app;
  }

  async createBuilderFromApplication(applicationId: number): Promise<Builder> {
    const [app] = await db.select().from(verificationApplications).where(eq(verificationApplications.id, applicationId));
    const [builder] = await db.insert(builders).values({
      userId: app.userId,
      businessName: app.businessName,
      bio: app.bio,
      specialties: app.specialties,
      location: app.location,
      zipCode: app.zipCode,
      hourlyRate: app.hourlyRate,
      maturity: app.maturity as any,
    }).returning();
    return builder;
  }

  async createApplicationPortfolio(data: InsertApplicationPortfolio): Promise<ApplicationPortfolio> {
    const [item] = await db.insert(applicationPortfolio).values(data).returning();
    return item;
  }

  async createApplicationReferral(data: InsertApplicationReferral): Promise<ApplicationReferral> {
    const [ref] = await db.insert(applicationReferrals).values(data).returning();
    return ref;
  }

  async verifyApplicationReferral(referralId: number, data: any): Promise<ApplicationReferral> {
    const [ref] = await db.update(applicationReferrals).set({ ...data }).where(eq(applicationReferrals.id, referralId)).returning();
    return ref;
  }

  // Builder ID verification methods
  async getBuilderIdVerification(builderId: number): Promise<BuilderIdVerification | undefined> {
    const [v] = await db.select().from(builderIdVerification).where(eq(builderIdVerification.builderId, builderId)).orderBy(desc(builderIdVerification.createdAt));
    return v;
  }

  async createBuilderIdVerification(data: any): Promise<BuilderIdVerification> {
    const [v] = await db.insert(builderIdVerification).values(data).returning();
    return v;
  }

  // Points/Equity methods
  async getBuilderPointsSummary(builderId: number): Promise<BuilderPointsSummary | null> {
    const [summary] = await db.select().from(builderPointsSummary).where(eq(builderPointsSummary.builderId, builderId));
    return summary ?? null;
  }

  async updateBuilderPointsSummary(builderId: number, data?: Partial<BuilderPointsSummary>): Promise<BuilderPointsSummary> {
    const existing = await this.getBuilderPointsSummary(builderId);
    if (existing) {
      const [s] = await db.update(builderPointsSummary).set({ ...(data ?? {}), updatedAt: new Date() }).where(eq(builderPointsSummary.builderId, builderId)).returning();
      return s;
    }
    const [s] = await db.insert(builderPointsSummary).values({ builderId, ...(data ?? {}) }).returning();
    return s;
  }

  async getBuilderPointsHistory(builderId: number, limit?: number): Promise<BuilderPoints[]> {
    let q = db.select().from(builderPoints).where(eq(builderPoints.builderId, builderId)).orderBy(desc(builderPoints.createdAt));
    if (limit) {
      return await (q as any).limit(limit);
    }
    return await q;
  }

  async getBuilderPointsSummariesForAdmin(): Promise<BuilderPointsSummary[]> {
    return await db.select().from(builderPointsSummary).orderBy(desc(builderPointsSummary.totalPoints as any));
  }

  async getBuilderEquityData(builderId: number): Promise<any> {
    const summary = await this.getBuilderPointsSummary(builderId);
    const assignments = await this.getBuilderVestingAssignments(builderId);
    return { summary, assignments };
  }

  async getBuilderDividendHistory(builderId: number): Promise<any[]> {
    return await db.select().from(builderPoints).where(and(eq(builderPoints.builderId, builderId), eq(builderPoints.pointType, 'dividend'))).orderBy(desc(builderPoints.createdAt));
  }

  async adjustBuilderPoints(builderId: number, data: any): Promise<BuilderPoints> {
    const [points] = await db.insert(builderPoints).values({ builderId, ...data }).returning();
    return points;
  }

  async getPointsRewards(filters?: any): Promise<PointsRewards[]> {
    return await db.select().from(pointsRewards).where(eq(pointsRewards.isActive, true));
  }

  async getPointsReward(id: number): Promise<PointsRewards | undefined> {
    const [reward] = await db.select().from(pointsRewards).where(eq(pointsRewards.id, id));
    return reward;
  }

  async createPointsRedemption(data: any): Promise<PointsRedemptions> {
    const [redemption] = await db.insert(pointsRedemptions).values(data).returning();
    return redemption;
  }

  async getBuilderRedemptions(builderId: number): Promise<PointsRedemptions[]> {
    return await db.select().from(pointsRedemptions).where(eq(pointsRedemptions.builderId, builderId)).orderBy(desc(pointsRedemptions.createdAt));
  }

  async getPointsConfiguration(): Promise<PointsConfiguration[]> {
    return await db.select().from(pointsConfiguration);
  }

  async updatePointsConfiguration(id: number, data: Partial<PointsConfiguration>): Promise<PointsConfiguration> {
    const [config] = await db.update(pointsConfiguration).set(data).where(eq(pointsConfiguration.id, id)).returning();
    return config;
  }

  async getPointsTransactionsForAdmin(status?: string): Promise<BuilderPoints[]> {
    if (status) {
      return await db.select().from(builderPoints).where(eq(builderPoints.status, status)).orderBy(desc(builderPoints.createdAt));
    }
    return await db.select().from(builderPoints).orderBy(desc(builderPoints.createdAt));
  }

  async reviewPointsTransaction(transactionId: number, data: any): Promise<BuilderPoints> {
    const [points] = await db.update(builderPoints).set({ ...data, updatedAt: new Date() }).where(eq(builderPoints.id, transactionId)).returning();
    return points;
  }

  async createBuybackRequest(builderId: number, points: number): Promise<BuilderPoints> {
    const [p] = await db.insert(builderPoints).values({ builderId, points: String(points), pointType: 'buyback', status: 'pending', description: 'Buyback request' }).returning();
    return p;
  }

  // Builder votes
  async getActiveVotes(builderId: number): Promise<BuilderVotes[]> {
    return await db.select().from(builderVotes).where(eq(builderVotes.isActive, true)).orderBy(desc(builderVotes.createdAt));
  }

  async getBuilderVoteResponse(voteId: string, builderId: number): Promise<BuilderVoteResponses | undefined> {
    const [response] = await db.select().from(builderVoteResponses).where(and(eq(builderVoteResponses.voteId, voteId), eq(builderVoteResponses.builderId, builderId)));
    return response;
  }

  async submitBuilderVote(data: any): Promise<BuilderVoteResponses> {
    const [response] = await db.insert(builderVoteResponses).values(data).returning();
    return response;
  }

  async getVoteResults(voteId: string): Promise<any> {
    const responses = await db.select().from(builderVoteResponses).where(eq(builderVoteResponses.voteId, voteId));
    return responses;
  }

  // Vesting schedules
  async getVestingSchedules(): Promise<VestingSchedule[]> {
    return await db.select().from(vestingSchedules).orderBy(asc(vestingSchedules.scheduleName));
  }

  async createVestingSchedule(data: InsertVestingSchedule): Promise<VestingSchedule> {
    const [schedule] = await db.insert(vestingSchedules).values(data).returning();
    return schedule;
  }

  async updateVestingSchedule(id: number, data: Partial<VestingSchedule>): Promise<VestingSchedule> {
    const [schedule] = await db.update(vestingSchedules).set({ ...data, updatedAt: new Date() }).where(eq(vestingSchedules.id, id)).returning();
    return schedule;
  }

  async deleteVestingSchedule(id: number): Promise<void> {
    await db.delete(vestingSchedules).where(eq(vestingSchedules.id, id));
  }

  async getBuilderVestingAssignments(builderId: number): Promise<BuilderVestingAssignment[]> {
    return await db.select().from(builderVestingAssignments).where(eq(builderVestingAssignments.builderId, builderId));
  }

  async createBuilderVestingAssignment(data: InsertBuilderVestingAssignment): Promise<BuilderVestingAssignment> {
    const [assignment] = await db.insert(builderVestingAssignments).values(data).returning();
    return assignment;
  }

  async processAllVestingSchedules(): Promise<void> {
    // Process vesting - stub implementation
    console.log('Processing all vesting schedules');
  }

  // Furniture ratings
  async createFurnitureRating(data: any): Promise<FurnitureRating> {
    const [rating] = await db.insert(furnitureRatings).values(data).returning();
    return rating;
  }

  async getFurnitureRatings(userId: string): Promise<FurnitureRating[]> {
    return await db.select().from(furnitureRatings).where(eq(furnitureRatings.userId, userId));
  }

  async getBuilderRatings(builderId: number): Promise<any[]> {
    return await db.select().from(reviews).where(eq(reviews.builderId, builderId)).orderBy(desc(reviews.createdAt));
  }

  async calculateMetricsBasedRating(orderId: string): Promise<void> {
    // Calculate and update ratings based on order metrics
    console.log('Calculating metrics-based rating for order:', orderId);
  }

  // Built hubs
  async findNearbyBuiltHubs(zipCode: string, radius: number): Promise<BuiltHub[]> {
    return await db.select().from(builtHubs).where(eq(builtHubs.isActive, true));
  }

  async getAllBuiltHubs(): Promise<BuiltHub[]> {
    return await db.select().from(builtHubs).where(eq(builtHubs.isActive, true));
  }

  // Builder availability
  async checkBuilderAvailability(zipCode: string, radius: number): Promise<any[]> {
    return await db.select().from(builders).where(eq(builders.isActive, true));
  }

  // Pieces / user built pieces
  async getUserBuiltPieces(userId: string): Promise<Piece[]> {
    return await db.select().from(pieces).where(eq(pieces.ownerId, userId));
  }

  // Supplier methods
  async getSupplierByBuilderId(builderId: number): Promise<Supplier | undefined> {
    const [supplier] = await db.select().from(suppliers)
      .innerJoin(builders, eq(suppliers.userId, builders.userId))
      .where(eq(builders.id, builderId))
      .then(rows => rows.map(r => r.suppliers));
    return supplier;
  }

  async createSupplier(data: InsertSupplier): Promise<Supplier> {
    const [supplier] = await db.insert(suppliers).values(data).returning();
    return supplier;
  }

  async getSupplierInventory(supplierId: number): Promise<SupplierInventory[]> {
    return await db.select().from(supplierInventory).where(eq(supplierInventory.supplierId, supplierId));
  }

  async createSupplierInventoryItem(data: InsertSupplierInventory): Promise<SupplierInventory> {
    const [item] = await db.insert(supplierInventory).values(data).returning();
    return item;
  }

  async updateSupplierInventoryItem(id: number, data: Partial<SupplierInventory>): Promise<SupplierInventory> {
    const [item] = await db.update(supplierInventory).set({ ...data, updatedAt: new Date() }).where(eq(supplierInventory.id, id)).returning();
    return item;
  }

  async deleteSupplierInventoryItem(id: number): Promise<void> {
    await db.delete(supplierInventory).where(eq(supplierInventory.id, id));
  }

  async getMaterials(categoryId?: number): Promise<Material[]> {
    if (categoryId !== undefined) {
      return await db.select().from(materials).where(eq(materials.categoryId, categoryId));
    }
    return await db.select().from(materials);
  }

  async getMaterialCategories(parentId?: number): Promise<MaterialCategory[]> {
    return await db.select().from(materialCategories);
  }

  async getMaterialOrders(orderId?: string, supplierId?: number): Promise<MaterialOrder[]> {
    const conditions: any[] = [];
    if (supplierId !== undefined) conditions.push(eq(materialOrders.supplierId, supplierId));
    if (orderId !== undefined) conditions.push(eq(materialOrders.orderId, orderId));
    if (conditions.length === 0) {
      return await db.select().from(materialOrders).orderBy(desc(materialOrders.createdAt));
    }
    return await db.select().from(materialOrders)
      .where(conditions.length === 1 ? conditions[0] : and(...conditions))
      .orderBy(desc(materialOrders.createdAt));
  }
}

export const storage = new DatabaseStorage();
