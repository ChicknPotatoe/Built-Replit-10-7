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
import { relations, sql } from "drizzle-orm";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

export const sessions = pgTable("sessions", {
  sid: varchar("sid", { length: 255 }).primaryKey(),
  sess: jsonb("sess").notNull(),
  expire: timestamp("expire").notNull(),
}, (table) => [index("IDX_session_expire").on(table.expire)]);

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 255 }).unique().notNull(),
  auth0Id: varchar("auth0_id", { length: 255 }).unique(),
  firstName: varchar("first_name", { length: 100 }),
  lastName: varchar("last_name", { length: 100 }),
  profileImageUrl: varchar("profile_image_url", { length: 500 }),
  userType: varchar("user_type", { length: 50 }).notNull().default("buyer"),
  stripeCustomerId: varchar("stripe_customer_id", { length: 255 }),
  isAdmin: boolean("is_admin").default(false),
  password: varchar("password", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const makerspaces = pgTable('makerspaces', {
  id: serial('id').primaryKey(),
  facilityName: varchar('facility_name', { length: 255 }).notNull(),
  city: varchar('city', { length: 100 }).notNull(),
  state: varchar('state', { length: 100 }).notNull(),
  address: varchar('address', { length: 500 }).notNull(),
  website: varchar('website', { length: 500 }),
  phone: varchar('phone', { length: 50 }),
  monthlyCostMin: decimal('monthly_cost_min', { precision: 10, scale: 2 }),
  monthlyCostMax: decimal('monthly_cost_max', { precision: 10, scale: 2 }),
  hourlyRate: decimal('hourly_rate', { precision: 10, scale: 2 }),
  dailyRate: decimal('daily_rate', { precision: 10, scale: 2 }),
  hoursOperation: varchar('hours_operation', { length: 255 }),
  foundedYear: integer('founded_year'),
  spaceSqFt: integer('space_sq_ft'),
  woodworkingFocus: varchar('woodworking_focus', { length: 50 }).default('medium').notNull(),
  cncAvailable: boolean('cnc_available').default(false),
  access24_7: boolean('access_24_7').default(false),
  storageAvailable: varchar('storage_available', { length: 255 }),
  safetyTrainingRequired: boolean('safety_training_required').default(true),
  classesOffered: varchar('classes_offered', { length: 255 }),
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

export const builders = pgTable("builders", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  businessName: varchar("business_name", { length: 255 }),
  bio: text("bio"),
  specialties: text("specialties").array(),
  location: varchar("location", { length: 255 }).notNull(),
  zipCode: varchar("zip_code", { length: 20 }).notNull(),
  latitude: decimal("latitude", { precision: 10, scale: 8 }),
  longitude: decimal("longitude", { precision: 11, scale: 8 }),
  hourlyRate: decimal("hourly_rate", { precision: 10, scale: 2 }),
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0"),
  reviewCount: integer("review_count").default(0),
  maturity: varchar("maturity", { length: 50 }).notNull().default("Professional"),
  verified: boolean("verified").default(false),
  isActive: boolean("is_active").default(true),
  status: varchar("status", { length: 50 }).notNull().default("identified"),
  claimedAt: timestamp("claimed_at"),
  claimedBy: integer("claimed_by").references(() => users.id),
  instagramUrl: varchar("instagram_url", { length: 500 }),
  tiktokUrl: varchar("tiktok_url", { length: 500 }),
  foundedYear: integer("founded_year"),
  businessPhone: varchar("business_phone", { length: 50 }),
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
  dimensions: varchar("dimensions", { length: 255 }),
  imageUrls: text("image_urls").array(),
  status: varchar("status", { length: 50 }).notNull().default("pending"),
  quotedPrice: decimal("quoted_price", { precision: 12, scale: 2 }),
  finalPrice: decimal("final_price", { precision: 12, scale: 2 }),
  estimatedCompletion: timestamp("estimated_completion"),
  actualCompletion: timestamp("actual_completion"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  orderId: uuid("order_id").references(() => orders.id, { onDelete: "cascade" }).notNull(),
  senderId: integer("sender_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  senderType: varchar("sender_type", { length: 20 }).notNull(),
  messageType: varchar("message_type", { length: 50 }).default('text'),
  content: text("content").notNull(),
  imageUrl: varchar("image_url", { length: 500 }),
  metadata: jsonb("metadata"),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const orderUpdates = pgTable("order_updates", {
  id: serial("id").primaryKey(),
  orderId: uuid("order_id").references(() => orders.id, { onDelete: "cascade" }).notNull(),
  senderId: integer("sender_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  message: text("message").notNull(),
  imageUrls: text("image_urls").array(),
  milestone: varchar("milestone", { length: 100 }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  orderId: uuid("order_id").references(() => orders.id, { onDelete: "cascade" }).notNull(),
  builderId: integer("builder_id").references(() => builders.id, { onDelete: "cascade" }).notNull(),
  buyerId: integer("buyer_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  rating: decimal("rating", { precision: 3, scale: 2 }).notNull(),
  content: text("content"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const designPlans = pgTable('design_plans', {
  id: serial('id').primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description'),
  designImageUrl: varchar('design_image_url', { length: 500 }),
  builderId: integer('builder_id').references(() => builders.id, { onDelete: 'cascade' }).notNull(),
  buyerId: integer('buyer_id').references(() => users.id, { onDelete: 'set null' }),
  orderId: uuid('order_id').references(() => orders.id, { onDelete: 'set null' }),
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

export const adminAccounts = pgTable("admin_accounts", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 255 }).unique().notNull(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  role: varchar("role", { length: 50 }).notNull().default("admin"),
  isActive: boolean("is_active").default(true),
  lastLoginAt: timestamp("last_login_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const adminSessions = pgTable("admin_sessions", {
  id: varchar("id", { length: 255 }).primaryKey(),
  adminId: integer("admin_id").references(() => adminAccounts.id, { onDelete: "cascade" }).notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  data: jsonb("data"),
});

export const adminActivityLog = pgTable("admin_activity_log", {
  id: serial("id").primaryKey(),
  adminId: integer("admin_id").references(() => adminAccounts.id),
  action: varchar("action", { length: 255 }).notNull(),
  targetType: varchar("target_type", { length: 100 }),
  targetId: varchar("target_id", { length: 255 }),
  details: jsonb("details"),
  ipAddress: varchar("ip_address", { length: 50 }),
  userAgent: varchar("user_agent", { length: 500 }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const builderNotifications = pgTable("builder_notifications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  message: text("message").notNull(),
  type: varchar("type", { length: 50 }).default("info"),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const builderApplications = pgTable("builder_applications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  businessName: varchar("business_name", { length: 255 }).notNull(),
  bio: text("bio").notNull(),
  specialties: text("specialties").array(),
  location: varchar("location", { length: 255 }).notNull(),
  zipCode: varchar("zip_code", { length: 20 }).notNull(),
  status: varchar("status", { length: 50 }).default("pending").notNull(),
  adminNotes: text("admin_notes"),
  rejectionReason: text("rejection_reason"),
  adminReviewerId: integer("admin_reviewer_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const applicationPortfolio = pgTable("application_portfolio", {
  id: serial("id").primaryKey(),
  applicationId: integer("application_id").references(() => builderApplications.id).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  imageUrl: varchar("image_url", { length: 500 }).notNull(),
  category: varchar("category", { length: 100 }),
  materials: text("materials").array(),
});

export const applicationReferrals = pgTable("application_referrals", {
  id: serial("id").primaryKey(),
  applicationId: integer("application_id").references(() => builderApplications.id).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 50 }),
  relationship: varchar("relationship", { length: 100 }),
});

export const builderMakerspaces = pgTable('builder_makerspaces', {
  id: serial('id').primaryKey(),
  builderId: integer('builder_id').references(() => builders.id, { onDelete: 'cascade' }).notNull(),
  makerspaceId: integer('makerspace_id').notNull().references(() => makerspaces.id, { onDelete: 'cascade' }),
  membershipStatus: varchar('membership_status', { length: 50 }).default('active').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const marketplaceListings = pgTable("marketplace_listings", {
  id: serial("id").primaryKey(),
  sellerId: integer("seller_id").references(() => users.id).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description").notNull(),
  category: varchar("category", { length: 100 }).notNull(),
  askingPrice: decimal("asking_price", { precision: 12, scale: 2 }).notNull(),
  zipCode: varchar("zip_code", { length: 20 }).notNull(),
  status: varchar("status", { length: 50 }).default("active").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const marketplaceInquiries = pgTable("marketplace_inquiries", {
  id: serial("id").primaryKey(),
  listingId: integer("listing_id").references(() => marketplaceListings.id).notNull(),
  buyerId: integer("buyer_id").references(() => users.id).notNull(),
  sellerId: integer("seller_id").references(() => users.id).notNull(),
  status: varchar("status", { length: 50 }).default("pending").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const marketplaceTransactions = pgTable("marketplace_transactions", {
  id: serial("id").primaryKey(),
  listingId: integer("listing_id").references(() => marketplaceListings.id).notNull(),
  inquiryId: integer("inquiry_id").references(() => marketplaceInquiries.id).notNull(),
  buyerId: integer("buyer_id").references(() => users.id).notNull(),
  sellerId: integer("seller_id").references(() => users.id).notNull(),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  status: varchar("status", { length: 50 }).default("pending").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const adminTasks = pgTable("admin_tasks", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  status: varchar("status", { length: 50 }).notNull().default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const builtHubs = pgTable("built_hubs", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  location: varchar("location", { length: 255 }).notNull(),
  zipCode: varchar("zip_code", { length: 20 }).notNull(),
  latitude: decimal("latitude", { precision: 10, scale: 8 }),
  longitude: decimal("longitude", { precision: 11, scale: 8 }),
});

export const designAnalyses = pgTable("design_analyses", {
  id: serial("id").primaryKey(),
  orderId: uuid("order_id").references(() => orders.id, { onDelete: "cascade" }).notNull(),
  originalDescription: text("original_description").notNull(),
});

export const alternativeOptions = pgTable("alternative_options", {
  id: serial("id").primaryKey(),
  orderId: uuid("order_id").references(() => orders.id, { onDelete: "cascade" }).notNull(),
  source: varchar("source", { length: 100 }).notNull(),
  productName: varchar("product_name", { length: 255 }).notNull(),
});

export const tradeoffAnalyses = pgTable("tradeoff_analyses", {
  id: serial("id").primaryKey(),
  orderId: uuid("order_id").references(() => orders.id, { onDelete: "cascade" }).notNull(),
});

export const userRelations = relations(users, ({ many }) => ({
  orders: many(orders),
  builders: many(builders),
}));

export const builderRelations = relations(builders, ({ one, many }) => ({
  user: one(users, { fields: [builders.userId], references: [users.id] }),
  orders: many(orders),
}));

export const designPlanRelations = relations(designPlans, ({ many, one }) => ({
  steps: many(designPlanSteps),
  builder: one(builders, { fields: [designPlans.builderId], references: [builders.id] }),
  order: one(orders, { fields: [designPlans.orderId], references: [orders.id] }),
}));

export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true, updatedAt: true });
export const selectUserSchema = createSelectSchema(users);
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export const insertBuilderSchema = createInsertSchema(builders).omit({ id: true, createdAt: true, updatedAt: true });
export type Builder = typeof builders.$inferSelect;
export type InsertBuilder = z.infer<typeof insertBuilderSchema>;

export const insertOrderSchema = createInsertSchema(orders).omit({ id: true, createdAt: true, updatedAt: true });
export type Order = typeof orders.$inferSelect;
export type InsertOrder = z.infer<typeof insertOrderSchema>;

export const insertMessageSchema = createInsertSchema(messages).omit({ id: true, createdAt: true });
export type Message = typeof messages.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;

export const insertPortfolioItemSchema = createInsertSchema(portfolioItems).omit({ id: true, createdAt: true });
export type PortfolioItem = typeof portfolioItems.$inferSelect;
export type InsertPortfolioItem = z.infer<typeof insertPortfolioItemSchema>;

export const insertReviewSchema = createInsertSchema(reviews).omit({ id: true, createdAt: true });
export type Review = typeof reviews.$inferSelect;
export type InsertReview = z.infer<typeof insertReviewSchema>;

export const insertBuilderApplicationSchema = createInsertSchema(builderApplications).omit({ id: true, createdAt: true, updatedAt: true });
export type BuilderApplication = typeof builderApplications.$inferSelect;
export type InsertBuilderApplication = z.infer<typeof insertBuilderApplicationSchema>;

export const insertOrderUpdateSchema = createInsertSchema(orderUpdates).omit({ id: true, createdAt: true });
export type OrderUpdate = typeof orderUpdates.$inferSelect;
export type InsertOrderUpdate = z.infer<typeof insertOrderUpdateSchema>;

export const insertAdminTaskSchema = createInsertSchema(adminTasks).omit({ id: true, createdAt: true });
export type AdminTask = typeof adminTasks.$inferSelect;
export type InsertAdminTask = z.infer<typeof insertAdminTaskSchema>;

export const insertDesignPlanSchema = createInsertSchema(designPlans).omit({ id: true, createdAt: true, updatedAt: true });
export type DesignPlan = typeof designPlans.$inferSelect;
export type InsertDesignPlan = z.infer<typeof insertDesignPlanSchema>;

export const insertDesignPlanStepSchema = createInsertSchema(designPlanSteps).omit({ id: true, createdAt: true, updatedAt: true });
export type DesignPlanStep = typeof designPlanSteps.$inferSelect;
export type InsertDesignPlanStep = z.infer<typeof insertDesignPlanStepSchema>;

export const insertBuilderNotificationSchema = createInsertSchema(builderNotifications).omit({ id: true, createdAt: true });
export type BuilderNotification = typeof builderNotifications.$inferSelect;
export type InsertBuilderNotification = z.infer<typeof insertBuilderNotificationSchema>;

export const insertApplicationPortfolioSchema = createInsertSchema(applicationPortfolio).omit({ id: true });
export type ApplicationPortfolio = typeof applicationPortfolio.$inferSelect;
export type InsertApplicationPortfolio = z.infer<typeof insertApplicationPortfolioSchema>;

export const insertApplicationReferralSchema = createInsertSchema(applicationReferrals).omit({ id: true });
export type ApplicationReferral = typeof applicationReferrals.$inferSelect;
export type InsertApplicationReferral = z.infer<typeof insertApplicationReferralSchema>;

export const insertMarketplaceListingSchema = createInsertSchema(marketplaceListings).omit({ id: true, createdAt: true });
export type MarketplaceListing = typeof marketplaceListings.$inferSelect;
export type InsertMarketplaceListing = z.infer<typeof insertMarketplaceListingSchema>;

export const insertMarketplaceInquirySchema = createInsertSchema(marketplaceInquiries).omit({ id: true, createdAt: true });
export type MarketplaceInquiry = typeof marketplaceInquiries.$inferSelect;
export type InsertMarketplaceInquiry = z.infer<typeof insertMarketplaceInquirySchema>;

export const insertMarketplaceTransactionSchema = createInsertSchema(marketplaceTransactions).omit({ id: true, createdAt: true });
export type MarketplaceTransaction = typeof marketplaceTransactions.$inferSelect;
export type InsertMarketplaceTransaction = z.infer<typeof insertMarketplaceTransactionSchema>;

export type Makerspace = typeof makerspaces.$inferSelect;
export type BuilderMakerspace = typeof builderMakerspaces.$inferSelect;
export type AdminAccount = typeof adminAccounts.$inferSelect;
export type BuiltHub = typeof builtHubs.$inferSelect;
export type DesignAnalysis = typeof designAnalyses.$inferSelect;
export type AlternativeOption = typeof alternativeOptions.$inferSelect;
export type TradeoffAnalysis = typeof tradeoffAnalyses.$inferSelect;
