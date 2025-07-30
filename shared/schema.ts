import {
  pgTable,
  text,
  varchar,
  timestamp,
  jsonb,
  index,
  serial,
  integer,
  decimal,
  boolean,
  uuid,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table - mandatory for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: varchar("email").unique().notNull(),
  auth0Id: varchar("auth0_id").unique(), // Okta user ID
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  userType: varchar("user_type").notNull().default("buyer"), // "buyer" or "builder"
  stripeCustomerId: varchar("stripe_customer_id"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Builder profiles
export const builders = pgTable("builders", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  businessName: varchar("business_name"),
  bio: text("bio"),
  specialties: text("specialties").array(),
  location: varchar("location").notNull(),
  zipCode: varchar("zip_code").notNull(),
  latitude: decimal("latitude", { precision: 10, scale: 8 }),
  longitude: decimal("longitude", { precision: 11, scale: 8 }),
  hourlyRate: decimal("hourly_rate", { precision: 10, scale: 2 }),
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0"),
  reviewCount: integer("review_count").default(0),
  maturity: varchar("maturity").notNull().default("Professional"), // Expert, Professional, Amateur, Hobbyist
  verified: boolean("verified").default(false),
  isActive: boolean("is_active").default(true),
  status: varchar("status").notNull().default("identified"), // "identified" (pre-built), "verified" (approved), "pending_claim" (claim submitted), "pending_new" (new application)
  claimedAt: timestamp("claimed_at"),
  claimedBy: varchar("claimed_by").references(() => users.id),
  instagramUrl: varchar("instagram_url"),
  foundedYear: integer("founded_year"),
  businessPhone: varchar("business_phone"),
  businessAddress: varchar("business_address"),
  websiteUrl: varchar("website_url"),
  additionalInfo: text("additional_info"),
  adminNotes: text("admin_notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Portfolio items
export const portfolioItems = pgTable("portfolio_items", {
  id: serial("id").primaryKey(),
  builderId: integer("builder_id").references(() => builders.id, { onDelete: "cascade" }).notNull(),
  title: varchar("title").notNull(),
  description: text("description"),
  imageUrl: varchar("image_url").notNull(),
  category: varchar("category"),
  materials: text("materials").array(),
  price: decimal("price", { precision: 10, scale: 2 }),
  createdAt: timestamp("created_at").defaultNow(),
});

// Furniture requests/orders
export const orders = pgTable("orders", {
  id: uuid("id").primaryKey().defaultRandom(),
  buyerId: varchar("buyer_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  builderId: integer("builder_id").references(() => builders.id, { onDelete: "cascade" }),
  title: varchar("title").notNull(),
  description: text("description").notNull(),
  category: varchar("category"),
  budget: decimal("budget", { precision: 10, scale: 2 }),
  materials: text("materials").array(),
  dimensions: text("dimensions"),
  imageUrls: text("image_urls").array(),
  status: varchar("status").notNull().default("pending"), // pending, quoted, accepted, in_progress, completed, cancelled
  quotedPrice: decimal("quoted_price", { precision: 10, scale: 2 }),
  finalPrice: decimal("final_price", { precision: 10, scale: 2 }),
  estimatedCompletion: timestamp("estimated_completion"),
  actualCompletion: timestamp("actual_completion"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Order updates/progress tracking
export const orderUpdates = pgTable("order_updates", {
  id: serial("id").primaryKey(),
  orderId: uuid("order_id").references(() => orders.id, { onDelete: "cascade" }).notNull(),
  senderId: varchar("sender_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  message: text("message").notNull(),
  imageUrls: text("image_urls").array(),
  milestone: varchar("milestone"), // materials_ordered, construction_started, ready_for_delivery, etc.
  createdAt: timestamp("created_at").defaultNow(),
});

// Messages between buyers and builders
export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  orderId: uuid("order_id").references(() => orders.id, { onDelete: "cascade" }).notNull(),
  senderId: varchar("sender_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  receiverId: varchar("receiver_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  content: text("content").notNull(),
  imageUrls: text("image_urls").array(),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Built Hubs - Automated manufacturing locations
export const builtHubs = pgTable("built_hubs", {
  id: serial("id").primaryKey(),
  name: varchar("name").notNull(),
  location: varchar("location").notNull(),
  zipCode: varchar("zip_code").notNull(),
  latitude: decimal("latitude", { precision: 10, scale: 8 }),
  longitude: decimal("longitude", { precision: 11, scale: 8 }),
  serviceRadius: integer("service_radius").default(50), // miles
  capabilities: text("capabilities").array(), // "3d_printing", "cnc_cutting", "laser_cutting", "assembly"
  materialTypes: text("material_types").array(), // "pla", "wood", "metal", "acrylic"
  maxDimensions: jsonb("max_dimensions"), // {length: 48, width: 24, height: 12}
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// AI Design Analysis results
export const designAnalyses = pgTable("design_analyses", {
  id: serial("id").primaryKey(),
  orderId: uuid("order_id").references(() => orders.id, { onDelete: "cascade" }).notNull(),
  originalDescription: text("original_description").notNull(),
  imageUrls: text("image_urls").array(),
  
  // AI Analysis Results
  designComplexity: varchar("design_complexity"), // "simple", "moderate", "complex"
  materialRequirements: jsonb("material_requirements"),
  estimatedDimensions: jsonb("estimated_dimensions"),
  constructionSteps: jsonb("construction_steps"),
  
  // Built Hub Analysis
  hubFeasible: boolean("hub_feasible").default(false),
  hubLimitations: text("hub_limitations").array(),
  hubRedesignSuggestions: text("hub_redesign_suggestions"),
  hubEstimatedCost: decimal("hub_estimated_cost", { precision: 10, scale: 2 }),
  hubEstimatedDays: integer("hub_estimated_days"),
  
  // Online Store Matches
  onlineMatches: jsonb("online_matches"), // Array of store matches
  
  createdAt: timestamp("created_at").defaultNow(),
});

// Builder Queue Management
export const builderQueues = pgTable("builder_queues", {
  id: serial("id").primaryKey(),
  builderId: integer("builder_id").references(() => builders.id, { onDelete: "cascade" }).notNull(),
  orderId: uuid("order_id").references(() => orders.id, { onDelete: "cascade" }).notNull(),
  position: integer("position").notNull(),
  estimatedStartDate: timestamp("estimated_start_date"),
  estimatedCompletionDate: timestamp("estimated_completion_date"),
  estimatedHours: decimal("estimated_hours", { precision: 8, scale: 2 }),
  
  // Progress tracking
  materialsOrderedDate: timestamp("materials_ordered_date"),
  materialsReceivedDate: timestamp("materials_received_date"),
  progressPercentage: integer("progress_percentage").default(0), // 0, 25, 50, 75, 100
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Alternative Purchase Options (online stores, local retailers)
export const alternativeOptions = pgTable("alternative_options", {
  id: serial("id").primaryKey(),
  orderId: uuid("order_id").references(() => orders.id, { onDelete: "cascade" }).notNull(),
  
  source: varchar("source").notNull(), // "wayfair", "crate_barrel", "west_elm", "local_store"
  productName: varchar("product_name").notNull(),
  productUrl: varchar("product_url"),
  imageUrl: varchar("image_url"),
  price: decimal("price", { precision: 10, scale: 2 }),
  
  // Matching scores
  designMatchScore: integer("design_match_score"), // 1-100
  functionalMatchScore: integer("functional_match_score"), // 1-100
  overallMatchScore: integer("overall_match_score"), // 1-100
  
  // Logistics
  estimatedDeliveryDays: integer("estimated_delivery_days"),
  shippingCost: decimal("shipping_cost", { precision: 10, scale: 2 }),
  returnPolicy: text("return_policy"),
  
  createdAt: timestamp("created_at").defaultNow(),
});

// Trade-off Analysis
export const tradeoffAnalyses = pgTable("tradeoff_analyses", {
  id: serial("id").primaryKey(),
  orderId: uuid("order_id").references(() => orders.id, { onDelete: "cascade" }).notNull(),
  
  // Builder Option
  builderEstimatedCost: decimal("builder_estimated_cost", { precision: 10, scale: 2 }),
  builderEstimatedDays: integer("builder_estimated_days"),
  builderQueuePosition: integer("builder_queue_position"),
  builderLocalSupportScore: integer("builder_local_support_score"), // 1-100
  builderDesignFitScore: integer("builder_design_fit_score"), // 1-100
  
  // Built Hub Option
  hubEstimatedCost: decimal("hub_estimated_cost", { precision: 10, scale: 2 }),
  hubEstimatedDays: integer("hub_estimated_days"),
  hubDesignFitScore: integer("hub_design_fit_score"), // 1-100
  hubAvailable: boolean("hub_available").default(false),
  
  // Best Alternative Option
  alternativeEstimatedCost: decimal("alternative_estimated_cost", { precision: 10, scale: 2 }),
  alternativeEstimatedDays: integer("alternative_estimated_days"),
  alternativeDesignFitScore: integer("alternative_design_fit_score"), // 1-100
  alternativeSource: varchar("alternative_source"),
  
  // Overall Recommendations
  recommendedOption: varchar("recommended_option"), // "builder", "hub", "alternative"
  recommendationReason: text("recommendation_reason"),
  
  createdAt: timestamp("created_at").defaultNow(),
});

// Reviews
export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  orderId: uuid("order_id").references(() => orders.id, { onDelete: "cascade" }).notNull(),
  builderId: integer("builder_id").references(() => builders.id, { onDelete: "cascade" }).notNull(),
  buyerId: varchar("buyer_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  rating: integer("rating").notNull(),
  comment: text("comment"),
  createdAt: timestamp("created_at").defaultNow(),
});

// User furniture preferences/ratings
export const furnitureRatings = pgTable("furniture_ratings", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  furnitureId: varchar("furniture_id").notNull(), // Can be portfolio item ID or external furniture ID
  furnitureType: varchar("furniture_type").notNull(), // "portfolio" or "sample"
  rating: varchar("rating").notNull(), // "like" or "dislike"
  furnitureData: jsonb("furniture_data"), // Store furniture details for reference
  createdAt: timestamp("created_at").defaultNow(),
});

// Marketplace listings for resale furniture
export const marketplaceListings = pgTable("marketplace_listings", {
  id: serial("id").primaryKey(),
  sellerId: varchar("seller_id").references(() => users.id).notNull(),
  builderId: integer("builder_id").references(() => builders.id), // Optional - if built by a verified builder
  orderId: uuid("order_id").references(() => orders.id), // Optional - if from a previous order
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description").notNull(),
  category: varchar("category", { length: 100 }).notNull(),
  originalPrice: decimal("original_price", { precision: 10, scale: 2 }),
  askingPrice: decimal("asking_price", { precision: 10, scale: 2 }).notNull(),
  estimatedValue: decimal("estimated_value", { precision: 10, scale: 2 }),
  condition: varchar("condition", { length: 50 }).notNull(), // excellent, good, fair
  dimensions: text("dimensions"),
  materials: text("materials"),
  zipCode: varchar("zip_code", { length: 10 }).notNull(),
  deliveryMethod: varchar("delivery_method", { length: 50 }).notNull(), // pickup, delivery, both
  deliveryCost: decimal("delivery_cost", { precision: 10, scale: 2 }),
  deliveryRadius: integer("delivery_radius"), // miles for delivery
  images: text("images").array(),
  status: varchar("status", { length: 50 }).default("active").notNull(), // active, sold, removed
  views: integer("views").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Marketplace inquiries and negotiations
export const marketplaceInquiries = pgTable("marketplace_inquiries", {
  id: serial("id").primaryKey(),
  listingId: integer("listing_id").references(() => marketplaceListings.id).notNull(),
  buyerId: varchar("buyer_id").references(() => users.id).notNull(),
  sellerId: varchar("seller_id").references(() => users.id).notNull(),
  offeredPrice: decimal("offered_price", { precision: 10, scale: 2 }),
  message: text("message"),
  status: varchar("status", { length: 50 }).default("pending").notNull(), // pending, accepted, rejected, countered
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Marketplace transactions
export const marketplaceTransactions = pgTable("marketplace_transactions", {
  id: serial("id").primaryKey(),
  listingId: integer("listing_id").references(() => marketplaceListings.id).notNull(),
  inquiryId: integer("inquiry_id").references(() => marketplaceInquiries.id).notNull(),
  buyerId: varchar("buyer_id").references(() => users.id).notNull(),
  sellerId: varchar("seller_id").references(() => users.id).notNull(),
  agreedPrice: decimal("agreed_price", { precision: 10, scale: 2 }).notNull(),
  deliveryMethod: varchar("delivery_method", { length: 50 }).notNull(),
  deliveryCost: decimal("delivery_cost", { precision: 10, scale: 2 }),
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(),
  stripePaymentIntentId: varchar("stripe_payment_intent_id"),
  status: varchar("status", { length: 50 }).default("pending").notNull(), // pending, paid, completed, cancelled
  deliveryDate: timestamp("delivery_date"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Messages for marketplace negotiations
export const marketplaceMessages = pgTable("marketplace_messages", {
  id: serial("id").primaryKey(),
  inquiryId: integer("inquiry_id").references(() => marketplaceInquiries.id).notNull(),
  senderId: varchar("sender_id").references(() => users.id).notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  builderProfile: many(builders),
  orders: many(orders),
  sentMessages: many(messages, { relationName: "sentMessages" }),
  receivedMessages: many(messages, { relationName: "receivedMessages" }),
  reviews: many(reviews),
  furnitureRatings: many(furnitureRatings),
}));

export const buildersRelations = relations(builders, ({ one, many }) => ({
  user: one(users, { fields: [builders.userId], references: [users.id] }),
  portfolioItems: many(portfolioItems),
  orders: many(orders),
  reviews: many(reviews),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  buyer: one(users, { fields: [orders.buyerId], references: [users.id] }),
  builder: one(builders, { fields: [orders.builderId], references: [builders.id] }),
  updates: many(orderUpdates),
  messages: many(messages),
  review: many(reviews),
}));

export const portfolioItemsRelations = relations(portfolioItems, ({ one }) => ({
  builder: one(builders, { fields: [portfolioItems.builderId], references: [builders.id] }),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
  order: one(orders, { fields: [messages.orderId], references: [orders.id] }),
  sender: one(users, { fields: [messages.senderId], references: [users.id] }),
  receiver: one(users, { fields: [messages.receiverId], references: [users.id] }),
}));

export const orderUpdatesRelations = relations(orderUpdates, ({ one }) => ({
  order: one(orders, { fields: [orderUpdates.orderId], references: [orders.id] }),
  sender: one(users, { fields: [orderUpdates.senderId], references: [users.id] }),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  order: one(orders, { fields: [reviews.orderId], references: [orders.id] }),
  builder: one(builders, { fields: [reviews.builderId], references: [builders.id] }),
  buyer: one(users, { fields: [reviews.buyerId], references: [users.id] }),
}));

export const furnitureRatingsRelations = relations(furnitureRatings, ({ one }) => ({
  user: one(users, { fields: [furnitureRatings.userId], references: [users.id] }),
}));

// Builder availability notifications
export const builderNotifications = pgTable("builder_notifications", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  zipCode: varchar("zip_code").notNull(),
  radius: integer("radius").notNull().default(25), // miles
  furnitureType: varchar("furniture_type"),
  budget: decimal("budget", { precision: 10, scale: 2 }),
  description: text("description"),
  isActive: boolean("is_active").default(true),
  notifiedAt: timestamp("notified_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const builderNotificationsRelations = relations(builderNotifications, ({ one }) => ({
  user: one(users, { fields: [builderNotifications.userId], references: [users.id] }),
}));

export const marketplaceListingsRelations = relations(marketplaceListings, ({ one, many }) => ({
  seller: one(users, { fields: [marketplaceListings.sellerId], references: [users.id] }),
  builder: one(builders, { fields: [marketplaceListings.builderId], references: [builders.id] }),
  order: one(orders, { fields: [marketplaceListings.orderId], references: [orders.id] }),
  inquiries: many(marketplaceInquiries),
  transactions: many(marketplaceTransactions),
}));

export const marketplaceInquiriesRelations = relations(marketplaceInquiries, ({ one, many }) => ({
  listing: one(marketplaceListings, { fields: [marketplaceInquiries.listingId], references: [marketplaceListings.id] }),
  buyer: one(users, { fields: [marketplaceInquiries.buyerId], references: [users.id] }),
  seller: one(users, { fields: [marketplaceInquiries.sellerId], references: [users.id] }),
  messages: many(marketplaceMessages),
  transactions: many(marketplaceTransactions),
}));

export const marketplaceTransactionsRelations = relations(marketplaceTransactions, ({ one }) => ({
  listing: one(marketplaceListings, { fields: [marketplaceTransactions.listingId], references: [marketplaceListings.id] }),
  inquiry: one(marketplaceInquiries, { fields: [marketplaceTransactions.inquiryId], references: [marketplaceInquiries.id] }),
  buyer: one(users, { fields: [marketplaceTransactions.buyerId], references: [users.id] }),
  seller: one(users, { fields: [marketplaceTransactions.sellerId], references: [users.id] }),
}));

export const marketplaceMessagesRelations = relations(marketplaceMessages, ({ one }) => ({
  inquiry: one(marketplaceInquiries, { fields: [marketplaceMessages.inquiryId], references: [marketplaceInquiries.id] }),
  sender: one(users, { fields: [marketplaceMessages.senderId], references: [users.id] }),
}));

export const builtHubsRelations = relations(builtHubs, ({ many }) => ({
  designAnalyses: many(designAnalyses),
}));

export const designAnalysesRelations = relations(designAnalyses, ({ one }) => ({
  order: one(orders, { fields: [designAnalyses.orderId], references: [orders.id] }),
}));

export const builderQueuesRelations = relations(builderQueues, ({ one }) => ({
  builder: one(builders, { fields: [builderQueues.builderId], references: [builders.id] }),
  order: one(orders, { fields: [builderQueues.orderId], references: [orders.id] }),
}));

export const alternativeOptionsRelations = relations(alternativeOptions, ({ one }) => ({
  order: one(orders, { fields: [alternativeOptions.orderId], references: [orders.id] }),
}));

export const tradeoffAnalysesRelations = relations(tradeoffAnalyses, ({ one }) => ({
  order: one(orders, { fields: [tradeoffAnalyses.orderId], references: [orders.id] }),
}));

// Schemas
export const upsertUserSchema = createInsertSchema(users).omit({
  createdAt: true,
  updatedAt: true,
});

export const insertBuilderSchema = createInsertSchema(builders).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertOrderSchema = createInsertSchema(orders).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPortfolioItemSchema = createInsertSchema(portfolioItems).omit({
  id: true,
  createdAt: true,
});

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  createdAt: true,
});

export const insertOrderUpdateSchema = createInsertSchema(orderUpdates).omit({
  id: true,
  createdAt: true,
});

export const insertReviewSchema = createInsertSchema(reviews).omit({
  id: true,
  createdAt: true,
});

// Types
export type UpsertUser = z.infer<typeof upsertUserSchema>;
export type User = typeof users.$inferSelect;
export type Builder = typeof builders.$inferSelect;
export type InsertBuilder = z.infer<typeof insertBuilderSchema>;
export type Order = typeof orders.$inferSelect;
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type PortfolioItem = typeof portfolioItems.$inferSelect;
export type InsertPortfolioItem = z.infer<typeof insertPortfolioItemSchema>;
export type Message = typeof messages.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type OrderUpdate = typeof orderUpdates.$inferSelect;
export type InsertOrderUpdate = z.infer<typeof insertOrderUpdateSchema>;
export type Review = typeof reviews.$inferSelect;
export type InsertReview = z.infer<typeof insertReviewSchema>;

export const insertFurnitureRatingSchema = createInsertSchema(furnitureRatings).omit({
  id: true,
  createdAt: true,
});

export type InsertFurnitureRating = z.infer<typeof insertFurnitureRatingSchema>;
export type FurnitureRating = typeof furnitureRatings.$inferSelect;

// New table schemas and types
export const insertBuiltHubSchema = createInsertSchema(builtHubs).omit({
  id: true,
  createdAt: true,
});

export const insertDesignAnalysisSchema = createInsertSchema(designAnalyses).omit({
  id: true,
  createdAt: true,
});

export const insertBuilderQueueSchema = createInsertSchema(builderQueues).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAlternativeOptionSchema = createInsertSchema(alternativeOptions).omit({
  id: true,
  createdAt: true,
});

export const insertTradeoffAnalysisSchema = createInsertSchema(tradeoffAnalyses).omit({
  id: true,
  createdAt: true,
});

export type BuiltHub = typeof builtHubs.$inferSelect;
export type InsertBuiltHub = z.infer<typeof insertBuiltHubSchema>;
export type DesignAnalysis = typeof designAnalyses.$inferSelect;
export type InsertDesignAnalysis = z.infer<typeof insertDesignAnalysisSchema>;
export type BuilderQueue = typeof builderQueues.$inferSelect;
export type InsertBuilderQueue = z.infer<typeof insertBuilderQueueSchema>;
export type AlternativeOption = typeof alternativeOptions.$inferSelect;
export type InsertAlternativeOption = z.infer<typeof insertAlternativeOptionSchema>;
export type TradeoffAnalysis = typeof tradeoffAnalyses.$inferSelect;
export type InsertTradeoffAnalysis = z.infer<typeof insertTradeoffAnalysisSchema>;

// Builder applications/claims awaiting admin approval
export const builderApplications = pgTable("builder_applications", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  builderId: integer("builder_id").references(() => builders.id, { onDelete: "cascade" }), // null for new applications
  applicationType: varchar("application_type").notNull(), // "claim" or "new"
  
  // Verification data provided by applicant
  businessName: varchar("business_name").notNull(),
  businessAddress: varchar("business_address").notNull(),
  businessPhone: varchar("business_phone").notNull(),
  instagramHandle: varchar("instagram_handle"),
  websiteUrl: varchar("website_url"),
  additionalInfo: text("additional_info").notNull(),
  
  // Application status
  status: varchar("status").notNull().default("pending"), // "pending", "approved", "rejected"
  adminNotes: text("admin_notes"),
  reviewedAt: timestamp("reviewed_at"),
  reviewedBy: varchar("reviewed_by").references(() => users.id),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertBuilderApplicationSchema = createInsertSchema(builderApplications);
export type BuilderApplication = typeof builderApplications.$inferSelect;
export type InsertBuilderApplication = typeof builderApplications.$inferInsert;

// Marketplace schema definitions
export const insertMarketplaceListingSchema = createInsertSchema(marketplaceListings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMarketplaceInquirySchema = createInsertSchema(marketplaceInquiries).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMarketplaceTransactionSchema = createInsertSchema(marketplaceTransactions).omit({
  id: true,
  createdAt: true,
});

export const insertMarketplaceMessageSchema = createInsertSchema(marketplaceMessages).omit({
  id: true,
  createdAt: true,
});

// Marketplace types
export type MarketplaceListing = typeof marketplaceListings.$inferSelect;
export type InsertMarketplaceListing = z.infer<typeof insertMarketplaceListingSchema>;
export type MarketplaceInquiry = typeof marketplaceInquiries.$inferSelect;
export type InsertMarketplaceInquiry = z.infer<typeof insertMarketplaceInquirySchema>;
export type MarketplaceTransaction = typeof marketplaceTransactions.$inferSelect;
export type InsertMarketplaceTransaction = z.infer<typeof insertMarketplaceTransactionSchema>;
export type MarketplaceMessage = typeof marketplaceMessages.$inferSelect;
export type InsertMarketplaceMessage = z.infer<typeof insertMarketplaceMessageSchema>;

export const insertBuilderNotificationSchema = createInsertSchema(builderNotifications).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  notifiedAt: true,
});

export type BuilderNotification = typeof builderNotifications.$inferSelect;
export type InsertBuilderNotification = z.infer<typeof insertBuilderNotificationSchema>;
