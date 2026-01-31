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
  date,
  foreignKey,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

// ==========================================
// CORE SYSTEM TABLES
// ==========================================

export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid", { length: 255 }).primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 255 }).unique().notNull(),
  auth0Id: varchar("auth0_id", { length: 255 }).unique(),
  firstName: varchar("first_name", { length: 100 }),
  lastName: varchar("last_name", { length: 100 }),
  profileImageUrl: varchar("profile_image_url", { length: 500 }),
  userType: varchar("user_type", { length: 50 }).notNull().default("buyer"),
  stripeCustomerId: varchar("stripe_customer_id", { length: 255 }),
  stripeSubscriptionId: varchar("stripe_subscription_id", { length: 255 }),
  isAdmin: boolean("is_admin").default(false),
  password: varchar("password", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const builders = pgTable("builders", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  businessName: varchar("business_name", { length: 255 }),
  bio: text("bio"),
  specialties: text("specialties").array(),
  location: varchar("location", { length: 255 }).notNull(),
  zipCode: varchar("zip_code", { length: 10 }).notNull(),
  latitude: decimal("latitude", { precision: 10, scale: 8 }),
  longitude: decimal("longitude", { precision: 11, scale: 8 }),
  hourlyRate: decimal("hourly_rate", { precision: 12, scale: 2 }),
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0"),
  reviewCount: integer("review_count").default(0),
  maturity: varchar("maturity", { length: 50 }).notNull().default("Professional"),
  verified: boolean("verified").default(false),
  isActive: boolean("is_active").default(true),
  status: varchar("status", { length: 50 }).notNull().default("identified"),
  claimedAt: timestamp("claimed_at"),
  claimedBy: varchar("claimed_by", { length: 255 }).references(() => users.id),
  instagramUrl: varchar("instagram_url", { length: 500 }),
  tiktokUrl: varchar("tiktok_url", { length: 500 }),
  foundedYear: integer("founded_year"),
  businessPhone: varchar("business_phone", { length: 20 }),
  businessAddress: varchar("business_address", { length: 500 }),
  websiteUrl: varchar("website_url", { length: 500 }),
  additionalInfo: text("additional_info"),
  adminNotes: text("admin_notes"),
  isDisabled: boolean("is_disabled").default(false),
  disabledReason: text("disabled_reason"),
  disabledAt: timestamp("disabled_at"),
  disabledBy: integer("disabled_by"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  profileImageUrl: varchar("profile_image_url_extra", { length: 500 }),
  totalProjects: integer("total_projects").default(0),
  portfolioImages: text("portfolio_images").array(),
});

export const portfolioItems = pgTable("portfolio_items", {
  id: serial("id").primaryKey(),
  builderId: integer("builder_id").references(() => builders.id, { onDelete: "cascade" }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  imageUrl: varchar("image_url", { length: 500 }).notNull(),
  category: varchar("category", { length: 100 }),
  materials: text("materials").array(),
  price: decimal("price", { precision: 12, scale: 2 }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const orders = pgTable("orders", {
  id: uuid("id").primaryKey().defaultRandom(),
  buyerId: integer("buyer_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  builderId: integer("builder_id").references(() => builders.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description").notNull(),
  category: varchar("category", { length: 100 }),
  budget: decimal("budget", { precision: 12, scale: 2 }),
  materials: text("materials").array(),
  dimensions: text("dimensions"),
  imageUrls: text("image_urls").array(),
  status: varchar("status", { length: 50 }).notNull().default("pending"),
  quotedPrice: decimal("quoted_price", { precision: 12, scale: 2 }),
  finalPrice: decimal("final_price", { precision: 12, scale: 2 }),
  estimatedCompletion: timestamp("estimated_completion"),
  actualCompletion: timestamp("actual_completion"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ==========================================
// MAKERSPACE SYSTEM
// ==========================================

export const makerspaces = pgTable('makerspaces', {
  id: serial('id').primaryKey(),
  facilityName: varchar('facility_name', { length: 255 }).notNull(),
  city: varchar('city', { length: 100 }).notNull(),
  state: varchar('state', { length: 50 }).notNull(),
  address: varchar('address', { length: 500 }).notNull(),
  website: varchar('website', { length: 500 }),
  phone: varchar('phone', { length: 20 }),
  monthlyCostMin: decimal('monthly_cost_min', { precision: 12, scale: 2 }),
  monthlyCostMax: decimal('monthly_cost_max', { precision: 12, scale: 2 }),
  hourlyRate: decimal('hourly_rate', { precision: 10, scale: 2 }),
  dailyRate: decimal('daily_rate', { precision: 10, scale: 2 }),
  hoursOperation: varchar('hours_operation', { length: 100 }),
  foundedYear: integer('founded_year'),
  spaceSqFt: integer('space_sq_ft'),
  woodworkingFocus: varchar('woodworking_focus', { length: 50 }).default('medium').notNull(),
  cncAvailable: boolean('cnc_available').default(false),
  access24_7: boolean('access_24_7').default(false),
  storageAvailable: varchar('storage_available', { length: 255 }),
  safetyTrainingRequired: boolean('safety_training_required').default(true),
  classesOffered: text('classes_offered'),
  specialization: varchar('specialization', { length: 255 }),
  equipment: jsonb('equipment'),
  latitude: decimal('latitude', { precision: 10, scale: 8 }),
  longitude: decimal('longitude', { precision: 11, scale: 8 }),
  isActive: boolean('is_active').default(true),
  isVerified: boolean('is_verified').default(false),
  lastVerified: timestamp('last_verified'),
  notes: text('notes'),
  tags: jsonb('tags'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const builderMakerspaces = pgTable('builder_makerspaces', {
  id: serial('id').primaryKey(),
  builderId: integer('builder_id').notNull().references(() => builders.id),
  makerspaceId: integer('makerspace_id').notNull().references(() => makerspaces.id),
  membershipType: varchar('membership_type', { length: 100 }),
  membershipStatus: varchar('membership_status', { length: 50 }).default('active').notNull(),
  memberSince: timestamp('member_since'),
  membershipExpiry: timestamp('membership_expiry'),
  customHourlyRate: decimal('custom_hourly_rate', { precision: 10, scale: 2 }),
  customDailyRate: decimal('custom_daily_rate', { precision: 10, scale: 2 }),
  customMonthlyRate: decimal('custom_monthly_rate', { precision: 12, scale: 2 }),
  accessLevel: varchar('access_level', { length: 50 }).default('basic').notNull(),
  has24_7Access: boolean('has_24_7_access').default(false),
  hasStorageAccess: boolean('has_storage_access').default(false),
  certifications: jsonb('certifications'),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

// ==========================================
// DESIGN PLAN SYSTEM
// ==========================================

export const designPlans = pgTable('design_plans', {
  id: serial('id').primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description'),
  designImageUrl: varchar('design_image_url', { length: 500 }),
  builderId: integer('builder_id').notNull().references(() => builders.id),
  buyerId: integer('buyer_id').references(() => users.id),
  orderId: uuid('order_id').references(() => orders.id),
  status: varchar('status', { length: 50 }).default('draft').notNull(),
  totalEstimatedHours: decimal('total_estimated_hours', { precision: 10, scale: 2 }),
  totalActualHours: decimal('total_actual_hours', { precision: 10, scale: 2 }).default('0'),
  estimatedCompletionDate: timestamp('estimated_completion_date'),
  actualCompletionDate: timestamp('actual_completion_date'),
  aiGenerated: boolean('ai_generated').default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const designPlanSteps = pgTable('design_plan_steps', {
  id: serial('id').primaryKey(),
  planId: integer('plan_id').references(() => designPlans.id, { onDelete: 'cascade' }).notNull(),
  stepNumber: integer('step_number').notNull(),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description'),
  estimatedHours: decimal('estimated_hours', { precision: 8, scale: 2 }),
  actualHours: decimal('actual_hours', { precision: 8, scale: 2 }).default('0'),
  status: varchar('status', { length: 50 }).default('pending').notNull(),
  startedAt: timestamp('started_at'),
  completedAt: timestamp('completed_at'),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

// ==========================================
// ADMIN SYSTEM
// ==========================================

export const adminAccounts = pgTable("admin_accounts", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  firstName: varchar("first_name", { length: 100 }),
  lastName: varchar("last_name", { length: 100 }),
  name: varchar("name", { length: 255 }),
  role: varchar("role", { length: 50 }).notNull().default("admin"),
  lastLoginAt: timestamp("last_login_at"),
  isActive: boolean("is_active").default(true),
  createdBy: integer("created_by"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const adminSessions = pgTable("admin_sessions", {
  id: varchar("id", { length: 255 }).primaryKey(),
  adminId: integer("admin_id").references(() => adminAccounts.id, { onDelete: "cascade" }).notNull(),
  data: jsonb("data").default({}),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const adminActivityLog = pgTable("admin_activity_log", {
  id: serial("id").primaryKey(),
  adminId: integer("admin_id").references(() => adminAccounts.id, { onDelete: "set null" }),
  action: varchar("action", { length: 255 }).notNull(),
  targetType: varchar("target_type", { length: 100 }),
  targetId: varchar("target_id", { length: 100 }),
  details: jsonb("details"),
  ipAddress: varchar("ip_address", { length: 45 }),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at").defaultNow(),
});

// ==========================================
// COMPATIBILITY TABLES
// ==========================================

export const orderUpdates = pgTable("order_updates", {
  id: serial("id").primaryKey(),
  orderId: uuid("order_id").references(() => orders.id, { onDelete: "cascade" }).notNull(),
  senderId: varchar("sender_id", { length: 255 }).references(() => users.id, { onDelete: "cascade" }).notNull(),
  message: text("message").notNull(),
  imageUrls: text("image_urls").array(),
  milestone: varchar("milestone", { length: 100 }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  orderId: uuid("order_id").references(() => orders.id, { onDelete: "cascade" }).notNull(),
  senderId: varchar("sender_id", { length: 255 }).references(() => users.id, { onDelete: "cascade" }).notNull(),
  senderType: varchar("sender_type", { length: 20 }).notNull(),
  messageType: varchar("message_type", { length: 50 }).default('text'),
  content: text("content").notNull(),
  imageUrl: varchar("image_url", { length: 500 }),
  metadata: jsonb("metadata"),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  orderId: uuid("order_id").references(() => orders.id, { onDelete: "cascade" }).notNull(),
  builderId: integer("builder_id").references(() => builders.id, { onDelete: "cascade" }).notNull(),
  buyerId: varchar("buyer_id", { length: 255 }).references(() => users.id, { onDelete: "cascade" }).notNull(),
  rating: decimal("rating", { precision: 3, scale: 2 }),
  comment: text("comment"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const builderApplications = pgTable("builder_applications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  status: varchar("status", { length: 50 }).notNull().default("pending"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const applicationPortfolio = pgTable("application_portfolio", {
  id: serial("id").primaryKey(),
  applicationId: integer("application_id").references(() => builderApplications.id).notNull(),
  imageUrl: varchar("image_url", { length: 500 }).notNull(),
});

export const applicationReferrals = pgTable("application_referrals", {
  id: serial("id").primaryKey(),
  applicationId: integer("application_id").references(() => builderApplications.id).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
});

export const furnitureRatings = pgTable("furniture_ratings", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id", { length: 255 }).references(() => users.id).notNull(),
  furnitureId: varchar("furniture_id", { length: 255 }).notNull(),
  rating: integer("rating").notNull(),
});

export const builtHubs = pgTable("built_hubs", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  location: varchar("location", { length: 500 }).notNull(),
});

export const designAnalyses = pgTable("design_analyses", {
  id: serial("id").primaryKey(),
  orderId: uuid("order_id").references(() => orders.id).notNull(),
  analysis: jsonb("analysis").notNull(),
});

export const alternativeOptions = pgTable("alternative_options", {
  id: serial("id").primaryKey(),
  orderId: uuid("order_id").references(() => orders.id).notNull(),
  options: jsonb("options").notNull(),
});

export const tradeoffAnalyses = pgTable("tradeoff_analyses", {
  id: serial("id").primaryKey(),
  orderId: uuid("order_id").references(() => orders.id).notNull(),
  analysis: jsonb("analysis").notNull(),
});

export const marketplaceListings = pgTable("marketplace_listings", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  price: decimal("price", { precision: 12, scale: 2 }).notNull(),
});

export const marketplaceInquiries = pgTable("marketplace_inquiries", {
  id: serial("id").primaryKey(),
  listingId: integer("listing_id").references(() => marketplaceListings.id).notNull(),
});

export const marketplaceTransactions = pgTable("marketplace_transactions", {
  id: serial("id").primaryKey(),
  listingId: integer("listing_id").references(() => marketplaceListings.id).notNull(),
  status: varchar("status", { length: 50 }).default("pending"),
});

export const marketplaceMessages = pgTable("marketplace_messages", {
  id: serial("id").primaryKey(),
  listingId: integer("listing_id").references(() => marketplaceListings.id).notNull(),
});

export const builderNotifications = pgTable("builder_notifications", {
  id: serial("id").primaryKey(),
  builderId: integer("builder_id").references(() => builders.id).notNull(),
});

export const builderIdVerification = pgTable("builder_id_verification", {
  id: serial("id").primaryKey(),
  builderId: integer("builder_id").references(() => builders.id).notNull(),
});

export const pointsConfiguration = pgTable("points_configuration", {
  id: serial("id").primaryKey(),
  key: varchar("key", { length: 255 }).notNull(),
  value: integer("value").notNull(),
});

export const builderPoints = pgTable("builder_points", {
  id: serial("id").primaryKey(),
  builderId: integer("builder_id").references(() => builders.id).notNull(),
});

export const builderPointsSummary = pgTable("builder_points_summary", {
  id: serial("id").primaryKey(),
  builderId: integer("builder_id").references(() => builders.id).notNull(),
});

export const pointsRewards = pgTable("points_rewards", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
});

export const pointsRedemptions = pgTable("points_redemptions", {
  id: serial("id").primaryKey(),
  builderId: integer("builder_id").references(() => builders.id).notNull(),
});

export const builderVotes = pgTable("builder_votes", {
  id: serial("id").primaryKey(),
  builderId: integer("builder_id").references(() => builders.id).notNull(),
});

export const builderVoteResponses = pgTable("builder_vote_responses", {
  id: serial("id").primaryKey(),
  voteId: integer("vote_id").references(() => builderVotes.id).notNull(),
});

export const vestingSchedules = pgTable("vesting_schedules", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
});

export const builderVestingAssignments = pgTable("builder_vesting_assignments", {
  id: serial("id").primaryKey(),
  builderId: integer("builder_id").references(() => builders.id).notNull(),
});

export const featureFlags = pgTable("feature_flags", {
  id: serial("id").primaryKey(),
  key: varchar("key", { length: 255 }).notNull(),
  name: varchar("name", { length: 255 }),
  enabled: boolean("enabled").default(false),
  configData: jsonb("config_data"),
  updatedBy: integer("updated_by"),
  updatedAt: timestamp("updated_at"),
});

export const suppliers = pgTable("suppliers", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
});

export const materialCategories = pgTable("material_categories", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
});

export const materials = pgTable("materials", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
});

export const supplierInventory = pgTable("supplier_inventory", {
  id: serial("id").primaryKey(),
  supplierId: integer("supplier_id").references(() => suppliers.id).notNull(),
});

export const builderMaterials = pgTable("builder_materials", {
  id: serial("id").primaryKey(),
  builderId: integer("builder_id").references(() => builders.id).notNull(),
});

export const orderMaterials = pgTable("order_materials", {
  id: serial("id").primaryKey(),
  orderId: uuid("order_id").references(() => orders.id).notNull(),
});

export const materialOrders = pgTable("material_orders", {
  id: serial("id").primaryKey(),
  builderId: integer("builder_id").references(() => builders.id).notNull(),
});

export const materialOrderItems = pgTable("material_order_items", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").references(() => materialOrders.id).notNull(),
});

export const makerspaceVerifications = pgTable("makerspace_verifications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
});

export const adminTasks = pgTable("admin_tasks", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  taskType: varchar("task_type", { length: 50 }),
  description: text("description"),
  priority: varchar("priority", { length: 20 }),
  status: varchar("status", { length: 50 }).default("pending"),
  userId: varchar("user_id", { length: 255 }),
  builderId: integer("builder_id"),
  orderId: varchar("order_id", { length: 255 }),
  assignedTo: integer("assigned_to"),
  createdBy: integer("created_by"),
  completedBy: integer("completed_by"),
  completedAt: timestamp("completed_at"),
  dueDate: timestamp("due_date"),
  notes: text("notes"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const siteUsageLog = pgTable("site_usage_log", {
  id: serial("id").primaryKey(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  action: varchar("action", { length: 255 }).notNull(),
  eventType: varchar("event_type", { length: 100 }),
  userId: varchar("user_id", { length: 255 }),
  builderId: integer("builder_id"),
  orderId: varchar("order_id", { length: 255 }),
  sessionId: varchar("session_id", { length: 255 }),
  metadata: jsonb("metadata"),
  ipAddress: varchar("ip_address", { length: 45 }),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const usageAnalytics = pgTable("usage_analytics", {
  id: serial("id").primaryKey(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  metric: varchar("metric", { length: 255 }).notNull(),
  value: integer("value").notNull(),
  date: varchar("date", { length: 10 }),
  period: varchar("period", { length: 20 }),
  newUserRegistrations: integer("new_user_registrations"),
  newBuilderRegistrations: integer("new_builder_registrations"),
  activeUsers: integer("active_users"),
  activeBuilders: integer("active_builders"),
  ordersCreated: integer("orders_created"),
  ordersCompleted: integer("orders_completed"),
  ordersCancelled: integer("orders_cancelled"),
  totalOrderValue: decimal("total_order_value", { precision: 20, scale: 2 }),
  buildersVerified: integer("builders_verified"),
  builderApplications: integer("builder_applications"),
  marketplaceListings: integer("marketplace_listings"),
  marketplaceSales: integer("marketplace_sales"),
  marketplaceSalesValue: decimal("marketplace_sales_value", { precision: 20, scale: 2 }),
  pageViews: integer("page_views"),
  uniqueVisitors: integer("unique_visitors"),
});

// ==========================================
// ZOD SCHEMAS & TYPES
// ==========================================

export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true, updatedAt: true });
export const insertBuilderSchema = createInsertSchema(builders).omit({ id: true, createdAt: true, updatedAt: true });
export const insertOrderSchema = createInsertSchema(orders).omit({ id: true, createdAt: true, updatedAt: true });
export const insertAdminAccountSchema = createInsertSchema(adminAccounts).omit({ id: true, createdAt: true, updatedAt: true });
export const insertFeatureFlagSchema = createInsertSchema(featureFlags).omit({ id: true, createdAt: true, updatedAt: true });
export const insertPortfolioItemSchema = createInsertSchema(portfolioItems).omit({ id: true, createdAt: true });
export const insertMessageSchema = createInsertSchema(messages).omit({ id: true, createdAt: true });
export const insertOrderUpdateSchema = createInsertSchema(orderUpdates).omit({ id: true, createdAt: true });
export const insertReviewSchema = createInsertSchema(reviews).omit({ id: true, createdAt: true });
export const insertBuilderNotificationSchema = createInsertSchema(builderNotifications).omit({ id: true });
export const insertMakerspaceVerificationSchema = createInsertSchema(makerspaceVerifications).omit({ id: true });
export const insertBuilderApplicationSchema = createInsertSchema(builderApplications).omit({ id: true, createdAt: true });
export const insertApplicationPortfolioSchema = createInsertSchema(applicationPortfolio).omit({ id: true });
export const insertApplicationReferralSchema = createInsertSchema(applicationReferrals).omit({ id: true });

export type User = typeof users.$inferSelect;
export type Builder = typeof builders.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type AdminAccount = typeof adminAccounts.$inferSelect;

// Compatibility aliases
export type InsertBuilderApplication = any;
export type BuilderApplication = any;
export type InsertApplicationPortfolio = any;
export type InsertApplicationReferral = any;
export type FurnitureRating = any;
export type InsertFurnitureRating = any;
export type BuiltHub = any;
export type DesignAnalysis = any;
export type AlternativeOption = any;
export type TradeoffAnalysis = any;
export type MarketplaceListing = any;
export type InsertMarketplaceListing = any;
export type MarketplaceInquiry = any;
export type InsertMarketplaceInquiry = any;
export type MarketplaceTransaction = any;
export type InsertMarketplaceTransaction = any;
export type MarketplaceMessage = any;
export type InsertMarketplaceMessage = any;
export type BuilderNotification = any;
export type InsertBuilderNotification = any;
export type BuilderIdVerification = any;
export type InsertBuilderIdVerification = any;
export type PointsConfiguration = any;
export type InsertPointsConfiguration = any;
export type BuilderPoints = any;
export type InsertBuilderPoints = any;
export type BuilderPointsSummary = any;
export type InsertBuilderPointsSummary = any;
export type PointsRewards = any;
export type InsertPointsRewards = any;
export type PointsRedemptions = any;
export type InsertPointsRedemptions = any;
export type BuilderVotes = any;
export type InsertBuilderVotes = any;
export type BuilderVoteResponses = any;
export type InsertBuilderVoteResponses = any;
export type VestingSchedule = any;
export type InsertVestingSchedule = any;
export type BuilderVestingAssignment = any;
export type InsertBuilderVestingAssignment = any;
export type FeatureFlag = any;
export type InsertFeatureFlag = any;
export type Supplier = any;
export type InsertSupplier = any;
export type MaterialCategory = any;
export type InsertMaterialCategory = any;
export type Material = any;
export type InsertMaterial = any;
export type SupplierInventory = any;
export type InsertSupplierInventory = any;
export type BuilderMaterial = any;
export type InsertBuilderMaterial = any;
export type OrderMaterial = any;
export type InsertOrderMaterial = any;
export type MaterialOrder = any;
export type InsertMaterialOrder = any;
export type MaterialOrderItem = any;
export type InsertMaterialOrderItem = any;
export type MakerspaceVerification = any;
export type InsertMakerspaceVerification = any;
export type AdminTask = any;
export type InsertAdminTask = any;
export type UpsertUser = any;
export type PortfolioItem = any;
export type InsertPortfolioItem = any;
export type Message = any;
export type InsertMessage = any;
export type OrderUpdate = any;
export type InsertOrderUpdate = any;
export type Review = any;
export type InsertReview = any;
export type SiteUsageLog = typeof siteUsageLog.$inferSelect;
export type InsertSiteUsageLog = any;
export type UsageAnalytics = typeof usageAnalytics.$inferSelect;
export type InsertUsageAnalytics = any;
