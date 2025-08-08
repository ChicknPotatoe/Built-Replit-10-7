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
  // Security enhancement - 2FA support
  twoFactorEnabled: boolean("two_factor_enabled").default(false),
  twoFactorSecret: varchar("two_factor_secret"),
  backupCodes: text("backup_codes").array(),
  lastLogin: timestamp("last_login"),
  loginAttempts: integer("login_attempts").default(0),
  accountLocked: boolean("account_locked").default(false),
  lockedUntil: timestamp("locked_until"),
  // Performance tracking
  lastActiveAt: timestamp("last_active_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_users_email").on(table.email),
  index("idx_users_auth0_id").on(table.auth0Id),
  index("idx_users_user_type").on(table.userType),
  index("idx_users_last_active").on(table.lastActiveAt),
  index("idx_users_created_at").on(table.createdAt),
]);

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
  tiktokUrl: varchar("tiktok_url"), // Added TikTok field
  foundedYear: integer("founded_year"),
  businessPhone: varchar("business_phone"),
  businessAddress: varchar("business_address"),
  websiteUrl: varchar("website_url"),
  additionalInfo: text("additional_info"),
  adminNotes: text("admin_notes"),
  isDisabled: boolean("is_disabled").default(false), // Admin control: completely disable builder from all results
  disabledReason: text("disabled_reason"), // Admin notes on why builder was disabled
  disabledAt: timestamp("disabled_at"), // When builder was disabled
  disabledBy: integer("disabled_by"), // Which admin disabled the builder
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_builders_user_id").on(table.userId),
  index("idx_builders_location").on(table.location),
  index("idx_builders_zip_code").on(table.zipCode),
  index("idx_builders_rating").on(table.rating),
  index("idx_builders_status").on(table.status),
  index("idx_builders_verified").on(table.verified),
  index("idx_builders_active").on(table.isActive),
  index("idx_builders_maturity").on(table.maturity),
  index("idx_builders_geo").on(table.latitude, table.longitude), // Geospatial indexing for location-based searches
]);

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
}, (table) => [
  index("idx_portfolio_builder_id").on(table.builderId),
  index("idx_portfolio_category").on(table.category),
  index("idx_portfolio_created_at").on(table.createdAt),
]);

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
}, (table) => [
  index("idx_orders_buyer_id").on(table.buyerId),
  index("idx_orders_builder_id").on(table.builderId),
  index("idx_orders_status").on(table.status),
  index("idx_orders_category").on(table.category),
  index("idx_orders_created_at").on(table.createdAt),
  index("idx_orders_updated_at").on(table.updatedAt),
]);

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

// Collaborative Projects - New feature for group furniture planning
export const collaborativeProjects = pgTable("collaborative_projects", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: varchar("title").notNull(),
  description: text("description"),
  ownerId: varchar("owner_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  builderId: integer("builder_id").references(() => builders.id, { onDelete: "set null" }),
  status: varchar("status").notNull().default("planning"), // planning, in_progress, completed, cancelled
  budget: decimal("budget", { precision: 10, scale: 2 }),
  estimatedBudget: decimal("estimated_budget", { precision: 10, scale: 2 }),
  currentPhase: varchar("current_phase").default("consultation"), // consultation, design_planning, material_selection, building_process, delivery_setup
  progressPercentage: integer("progress_percentage").default(0),
  timeline: jsonb("timeline"), // Array of project phases with dates and status
  specifications: jsonb("specifications"), // Detailed project specs (dimensions, materials, etc.)
  inviteCode: varchar("invite_code").unique(), // For sharing project with collaborators
  settings: jsonb("settings").default('{}'), // Project-specific settings
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Project Collaborators - People involved in collaborative projects
export const projectCollaborators = pgTable("project_collaborators", {
  id: serial("id").primaryKey(),
  projectId: uuid("project_id").references(() => collaborativeProjects.id, { onDelete: "cascade" }).notNull(),
  userId: varchar("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  role: varchar("role").notNull().default("collaborator"), // owner, builder, designer, collaborator
  permissions: jsonb("permissions").default('{"view": true, "comment": true, "vote": true}'),
  joinedAt: timestamp("joined_at").defaultNow(),
});

// Project Decisions - Voting system for collaborative decisions
export const projectDecisions = pgTable("project_decisions", {
  id: serial("id").primaryKey(),
  projectId: uuid("project_id").references(() => collaborativeProjects.id, { onDelete: "cascade" }).notNull(),
  title: varchar("title").notNull(),
  description: text("description"),
  options: jsonb("options").notNull(), // Array of decision options
  votes: jsonb("votes").default('{}'), // Object mapping userId to voted option
  status: varchar("status").default("voting"), // voting, decided, archived
  decidedOption: varchar("decided_option"),
  deadline: timestamp("deadline"),
  createdBy: varchar("created_by").references(() => users.id, { onDelete: "cascade" }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Project Design Board - Inspiration and design elements
export const projectDesignBoard = pgTable("project_design_board", {
  id: serial("id").primaryKey(),
  projectId: uuid("project_id").references(() => collaborativeProjects.id, { onDelete: "cascade" }).notNull(),
  type: varchar("type").notNull(), // "inspiration", "reference", "spec", "model"
  title: varchar("title"),
  description: text("description"),
  imageUrl: varchar("image_url"),
  fileUrl: varchar("file_url"),
  metadata: jsonb("metadata"), // Additional data like dimensions, colors, etc.
  addedBy: varchar("added_by").references(() => users.id, { onDelete: "cascade" }).notNull(),
  tags: text("tags").array(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Project Budget Items - Detailed budget tracking
export const projectBudgetItems = pgTable("project_budget_items", {
  id: serial("id").primaryKey(),
  projectId: uuid("project_id").references(() => collaborativeProjects.id, { onDelete: "cascade" }).notNull(),
  category: varchar("category").notNull(), // "design", "materials", "labor", "delivery", "other"
  item: varchar("item").notNull(),
  estimatedCost: decimal("estimated_cost", { precision: 10, scale: 2 }),
  actualCost: decimal("actual_cost", { precision: 10, scale: 2 }),
  status: varchar("status").default("estimated"), // estimated, quoted, approved, paid
  notes: text("notes"),
  addedBy: varchar("added_by").references(() => users.id, { onDelete: "cascade" }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Project Timeline Activities - Activity feed for collaborative projects
export const projectActivities = pgTable("project_activities", {
  id: serial("id").primaryKey(),
  projectId: uuid("project_id").references(() => collaborativeProjects.id, { onDelete: "cascade" }).notNull(),
  userId: varchar("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  activityType: varchar("activity_type").notNull(), // "created", "joined", "voted", "added_design", "updated_budget", "comment", "phase_change"
  description: text("description").notNull(),
  metadata: jsonb("metadata"), // Additional activity-specific data
  createdAt: timestamp("created_at").defaultNow(),
});

// Messages between buyers and builders with photo uploads
export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  orderId: uuid("order_id").references(() => orders.id, { onDelete: "cascade" }).notNull(),
  senderId: varchar("sender_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  senderType: varchar("sender_type", { length: 20 }).notNull(), // 'buyer' or 'builder'
  messageType: varchar("message_type", { length: 50 }).default('text'), // 'text', 'image', 'milestone', 'system'
  content: text("content").notNull(),
  imageUrl: varchar("image_url", { length: 500 }),
  metadata: jsonb("metadata"), // For storing additional data like milestone info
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



// Reviews with metrics-based system
export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  orderId: uuid("order_id").references(() => orders.id, { onDelete: "cascade" }).notNull(),
  builderId: integer("builder_id").references(() => builders.id, { onDelete: "cascade" }).notNull(),
  buyerId: varchar("buyer_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  
  // System-calculated metrics (1-5 scale)
  onTimeDeliveryScore: decimal("on_time_delivery_score", { precision: 3, scale: 2 }),
  priceAccuracyScore: decimal("price_accuracy_score", { precision: 3, scale: 2 }),
  designAccuracyScore: decimal("design_accuracy_score", { precision: 3, scale: 2 }),
  communicationScore: decimal("communication_score", { precision: 3, scale: 2 }),
  
  // Customer review - Yes/No question
  wouldRecommend: boolean("would_recommend"),
  customerComment: text("customer_comment"),
  
  // AI analysis scores
  aiQualityScore: decimal("ai_quality_score", { precision: 3, scale: 2 }),
  aiAnalysisData: jsonb("ai_analysis_data"),
  
  // Overall calculated rating
  overallRating: decimal("overall_rating", { precision: 3, scale: 2 }),
  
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

// Admin accounts - highly secure admin system
export const adminAccounts = pgTable("admin_accounts", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 255 }).unique().notNull(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  name: varchar("name", { length: 100 }).notNull(),
  role: varchar("role", { length: 50 }).notNull().default("admin"), // admin, super_admin
  isActive: boolean("is_active").default(true).notNull(),
  lastLoginAt: timestamp("last_login_at"),
  createdBy: integer("created_by").references(() => adminAccounts.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Admin sessions for secure login tracking
export const adminSessions = pgTable("admin_sessions", {
  id: varchar("id", { length: 128 }).primaryKey(), // session ID
  adminId: integer("admin_id").references(() => adminAccounts.id, { onDelete: "cascade" }).notNull(),
  data: jsonb("data"), // session data
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Feature flags system
export const featureFlags = pgTable("feature_flags", {
  id: serial("id").primaryKey(),
  key: varchar("key", { length: 100 }).unique().notNull(), // unique identifier like "site_password_protection"
  name: varchar("name", { length: 200 }).notNull(), // human-readable name
  description: text("description"), // what this flag controls
  enabled: boolean("enabled").default(false).notNull(),
  configData: jsonb("config_data"), // additional configuration if needed
  createdBy: integer("created_by").references(() => adminAccounts.id),
  updatedBy: integer("updated_by").references(() => adminAccounts.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Admin activity log for audit trail
export const adminActivityLog = pgTable("admin_activity_log", {
  id: serial("id").primaryKey(),
  adminId: integer("admin_id").references(() => adminAccounts.id, { onDelete: "cascade" }).notNull(),
  action: varchar("action", { length: 100 }).notNull(), // login, logout, create_admin, delete_admin, update_feature_flag
  targetType: varchar("target_type", { length: 50 }), // admin_account, feature_flag
  targetId: varchar("target_id", { length: 50 }), // ID of affected resource
  details: jsonb("details"), // additional action details
  ipAddress: varchar("ip_address", { length: 45 }),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Site Usage Analytics - Track key user activities
export const siteUsageLog = pgTable("site_usage_log", {
  id: serial("id").primaryKey(),
  eventType: varchar("event_type", { length: 100 }).notNull(), // user_registered, builder_registered, order_created, order_completed, etc.
  userId: varchar("user_id").references(() => users.id, { onDelete: "set null"}), // Optional - for logged in events
  builderId: integer("builder_id").references(() => builders.id, { onDelete: "set null"}), // Optional - for builder events
  orderId: uuid("order_id").references(() => orders.id, { onDelete: "set null"}), // Optional - for order events
  sessionId: varchar("session_id", { length: 128 }), // Track anonymous sessions
  metadata: jsonb("metadata"), // Additional event-specific data (location, referrer, device, etc.)
  ipAddress: varchar("ip_address", { length: 45 }),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Admin Tasks - Track pending admin actions
export const adminTasks = pgTable("admin_tasks", {
  id: serial("id").primaryKey(),
  taskType: varchar("task_type", { length: 100 }).notNull(), // verify_builder, review_report, moderate_content, etc.
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description"),
  priority: varchar("priority", { length: 20 }).default("medium").notNull(), // low, medium, high, urgent
  status: varchar("status", { length: 50 }).default("pending").notNull(), // pending, in_progress, completed, cancelled
  
  // Related entities
  userId: varchar("user_id").references(() => users.id, { onDelete: "cascade" }), // User involved in task
  builderId: integer("builder_id").references(() => builders.id, { onDelete: "cascade" }), // Builder involved in task
  orderId: uuid("order_id").references(() => orders.id, { onDelete: "cascade" }), // Order involved in task
  
  // Task management
  assignedTo: integer("assigned_to").references(() => adminAccounts.id),
  createdBy: integer("created_by").references(() => adminAccounts.id),
  completedBy: integer("completed_by").references(() => adminAccounts.id),
  dueDate: timestamp("due_date"),
  completedAt: timestamp("completed_at"),
  
  // Additional data
  metadata: jsonb("metadata"), // Task-specific data
  notes: text("notes"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Usage Analytics Summary - Daily/weekly/monthly aggregates for reporting
export const usageAnalytics = pgTable("usage_analytics", {
  id: serial("id").primaryKey(),
  date: date("date").notNull(),
  period: varchar("period", { length: 20 }).notNull(), // daily, weekly, monthly
  
  // User metrics
  newUserRegistrations: integer("new_user_registrations").default(0),
  newBuilderRegistrations: integer("new_builder_registrations").default(0),
  activeUsers: integer("active_users").default(0), // Users who performed any action
  activeBuilders: integer("active_builders").default(0),
  
  // Order metrics  
  ordersCreated: integer("orders_created").default(0),
  ordersCompleted: integer("orders_completed").default(0),
  ordersCancelled: integer("orders_cancelled").default(0),
  totalOrderValue: decimal("total_order_value", { precision: 12, scale: 2 }).default("0.00"),
  
  // Builder metrics
  buildersVerified: integer("builders_verified").default(0),
  builderApplications: integer("builder_applications").default(0),
  
  // Marketplace metrics
  marketplaceListings: integer("marketplace_listings").default(0),
  marketplaceSales: integer("marketplace_sales").default(0),
  marketplaceSalesValue: decimal("marketplace_sales_value", { precision: 12, scale: 2 }).default("0.00"),
  
  // Site metrics
  pageViews: integer("page_views").default(0),
  uniqueVisitors: integer("unique_visitors").default(0),
  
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

// Builder Points System Tables

// ID Verification for builders to join points program
export const builderIdVerification = pgTable("builder_id_verification", {
  id: serial("id").primaryKey(),
  builderId: integer("builder_id").references(() => builders.id, { onDelete: "cascade" }).notNull(),
  documentType: varchar("document_type").notNull(), // "drivers_license", "passport", "business_license"
  documentNumber: varchar("document_number").notNull(),
  documentImageUrl: varchar("document_image_url"), // encrypted storage path
  fullName: varchar("full_name").notNull(),
  dateOfBirth: varchar("date_of_birth"), // stored as string for privacy
  address: text("address"),
  businessLegalName: varchar("business_legal_name"), // if business verification
  taxId: varchar("tax_id"), // encrypted
  verificationStatus: varchar("verification_status").notNull().default("pending"), // pending, approved, rejected, expired
  verifiedAt: timestamp("verified_at"),
  verifiedBy: varchar("verified_by"), // admin user ID
  expiresAt: timestamp("expires_at"), // verification expiration
  rejectionReason: text("rejection_reason"),
  metadata: jsonb("metadata"), // additional verification data
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Points configuration system - allows dynamic adjustment of scoring
export const pointsConfiguration = pgTable("points_configuration", {
  id: serial("id").primaryKey(),
  configKey: varchar("config_key").unique().notNull(), // "pieces_built_multiplier", "revenue_percentage", etc.
  configValue: decimal("config_value", { precision: 10, scale: 4 }).notNull(),
  description: text("description"),
  category: varchar("category").notNull(), // "scoring", "rewards", "voting"
  isActive: boolean("is_active").default(true),
  validFrom: timestamp("valid_from").defaultNow(),
  validUntil: timestamp("valid_until"),
  createdBy: varchar("created_by"), // admin user ID
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Builder points ledger - tracks all point earning activities
export const builderPoints = pgTable("builder_points", {
  id: serial("id").primaryKey(),
  builderId: integer("builder_id").references(() => builders.id, { onDelete: "cascade" }).notNull(),
  pointType: varchar("point_type").notNull(), // "pieces_built", "revenue_generated", "tier_bonus", "activity_bonus", "manual_adjustment"
  points: decimal("points", { precision: 12, scale: 2 }).notNull(),
  description: text("description"),
  referenceId: varchar("reference_id"), // order ID, transaction ID, etc.
  referenceTable: varchar("reference_table"), // "orders", "marketplace_transactions", etc.
  multiplier: decimal("multiplier", { precision: 6, scale: 4 }).default("1.0000"),
  calculationMethod: text("calculation_method"), // formula used for calculation
  isReversible: boolean("is_reversible").default(true),
  reversedAt: timestamp("reversed_at"),
  reversedBy: varchar("reversed_by"),
  reversalReason: text("reversal_reason"),
  awardedAt: timestamp("awarded_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Builder points summary - cached aggregated points for performance
export const builderPointsSummary = pgTable("builder_points_summary", {
  id: serial("id").primaryKey(),
  builderId: integer("builder_id").references(() => builders.id, { onDelete: "cascade" }).notNull().unique(),
  totalPoints: decimal("total_points", { precision: 12, scale: 2 }).default("0"),
  availablePoints: decimal("available_points", { precision: 12, scale: 2 }).default("0"), // after redemptions
  lifetimePoints: decimal("lifetime_points", { precision: 12, scale: 2 }).default("0"),
  piecesBuilt: integer("pieces_built").default(0),
  revenueGenerated: decimal("revenue_generated", { precision: 12, scale: 2 }).default("0"),
  activeMonths: integer("active_months").default(0),
  currentTier: varchar("current_tier").default("Bronze"), // Bronze, Silver, Gold, Platinum, Diamond
  tierPoints: decimal("tier_points", { precision: 12, scale: 2 }).default("0"), // points from tier bonuses
  votingPower: decimal("voting_power", { precision: 12, scale: 2 }).default("0"),
  lastCalculatedAt: timestamp("last_calculated_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Rewards catalog - available rewards builders can redeem
export const pointsRewards = pgTable("points_rewards", {
  id: serial("id").primaryKey(),
  title: varchar("title").notNull(),
  description: text("description"),
  category: varchar("category").notNull(), // "tools", "materials", "training", "cash", "marketplace", "voting"
  pointsCost: decimal("points_cost", { precision: 10, scale: 2 }).notNull(),
  cashValue: decimal("cash_value", { precision: 10, scale: 2 }), // equivalent cash value
  rewardType: varchar("reward_type").notNull(), // "physical", "digital", "service", "cash", "voting_rights"
  imageUrl: varchar("image_url"),
  availableQuantity: integer("available_quantity"), // null = unlimited
  maxRedemptionsPerBuilder: integer("max_redemptions_per_builder").default(1),
  tierRequirement: varchar("tier_requirement"), // minimum tier to redeem
  isActive: boolean("is_active").default(true),
  isSpecialEvent: boolean("is_special_event").default(false),
  eventStartDate: timestamp("event_start_date"),
  eventEndDate: timestamp("event_end_date"),
  redemptionInstructions: text("redemption_instructions"),
  metadata: jsonb("metadata"), // additional reward data
  createdBy: varchar("created_by"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Reward redemptions tracking
export const pointsRedemptions = pgTable("points_redemptions", {
  id: serial("id").primaryKey(),
  builderId: integer("builder_id").references(() => builders.id, { onDelete: "cascade" }).notNull(),
  rewardId: integer("reward_id").references(() => pointsRewards.id, { onDelete: "cascade" }).notNull(),
  pointsSpent: decimal("points_spent", { precision: 10, scale: 2 }).notNull(),
  status: varchar("status").notNull().default("pending"), // pending, approved, shipped, delivered, cancelled
  redemptionCode: varchar("redemption_code").unique(), // unique code for tracking
  shippingAddress: text("shipping_address"),
  trackingNumber: varchar("tracking_number"),
  notes: text("notes"),
  approvedBy: varchar("approved_by"),
  approvedAt: timestamp("approved_at"),
  shippedAt: timestamp("shipped_at"),
  deliveredAt: timestamp("delivered_at"),
  cancelledAt: timestamp("cancelled_at"),
  cancellationReason: text("cancellation_reason"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Voting system for builders
export const builderVotes = pgTable("builder_votes", {
  id: serial("id").primaryKey(),
  voteId: varchar("vote_id").notNull().unique(), // unique identifier for each vote topic
  title: varchar("title").notNull(),
  description: text("description"),
  voteType: varchar("vote_type").notNull(), // "feature_request", "policy_change", "platform_update", "community_decision"
  options: jsonb("options").notNull(), // array of voting options
  minimumTier: varchar("minimum_tier").default("Bronze"), // minimum tier to participate
  minimumPoints: decimal("minimum_points", { precision: 10, scale: 2 }).default("0"),
  isActive: boolean("is_active").default(true),
  startDate: timestamp("start_date").defaultNow(),
  endDate: timestamp("end_date").notNull(),
  createdBy: varchar("created_by"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Individual vote responses
export const builderVoteResponses = pgTable("builder_vote_responses", {
  id: serial("id").primaryKey(),
  voteId: varchar("vote_id").references(() => builderVotes.voteId, { onDelete: "cascade" }).notNull(),
  builderId: integer("builder_id").references(() => builders.id, { onDelete: "cascade" }).notNull(),
  selectedOption: varchar("selected_option").notNull(),
  votingPowerUsed: decimal("voting_power_used", { precision: 12, scale: 2 }).notNull(),
  comment: text("comment"), // optional comment with vote
  votedAt: timestamp("voted_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
},
(table) => [
  // Ensure one vote per builder per topic
  index("unique_builder_vote").on(table.voteId, table.builderId)
]);

// Vesting schedules configuration
export const vestingSchedules = pgTable("vesting_schedules", {
  id: serial("id").primaryKey(),
  scheduleName: varchar("schedule_name").notNull(),
  vestingType: varchar("vesting_type").notNull(), // 'cliff', 'linear', 'milestone'
  cliffPeriodMonths: integer("cliff_period_months").default(0),
  totalVestingMonths: integer("total_vesting_months").notNull(),
  vestingPercentage: decimal("vesting_percentage", { precision: 5, scale: 2 }).default("100.00"),
  milestoneCriteria: jsonb("milestone_criteria"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Builder vesting assignments
export const builderVestingAssignments = pgTable("builder_vesting_assignments", {
  id: serial("id").primaryKey(),
  builderId: integer("builder_id").notNull().references(() => builders.id, { onDelete: "cascade" }),
  vestingScheduleId: integer("vesting_schedule_id").notNull().references(() => vestingSchedules.id),
  startDate: timestamp("start_date").notNull(),
  totalPointsAllocated: decimal("total_points_allocated", { precision: 10, scale: 2 }).notNull(),
  vestedPoints: decimal("vested_points", { precision: 10, scale: 2 }).default("0"),
  unvestedPoints: decimal("unvested_points", { precision: 10, scale: 2 }).default("0"),
  lastVestingCalculation: timestamp("last_vesting_calculation"),
  isActive: boolean("is_active").default(true),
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

// Admin relations
export const adminAccountsRelations = relations(adminAccounts, ({ one, many }) => ({
  createdBy: one(adminAccounts, { fields: [adminAccounts.createdBy], references: [adminAccounts.id], relationName: "createdBy" }),
  createdAdmins: many(adminAccounts, { relationName: "createdBy" }),
  sessions: many(adminSessions),
  activityLogs: many(adminActivityLog),
  createdFeatureFlags: many(featureFlags, { relationName: "createdBy" }),
  updatedFeatureFlags: many(featureFlags, { relationName: "updatedBy" }),
}));

export const adminSessionsRelations = relations(adminSessions, ({ one }) => ({
  admin: one(adminAccounts, { fields: [adminSessions.adminId], references: [adminAccounts.id] }),
}));

export const featureFlagsRelations = relations(featureFlags, ({ one }) => ({
  createdBy: one(adminAccounts, { fields: [featureFlags.createdBy], references: [adminAccounts.id], relationName: "createdBy" }),
  updatedBy: one(adminAccounts, { fields: [featureFlags.updatedBy], references: [adminAccounts.id], relationName: "updatedBy" }),
}));

export const adminActivityLogRelations = relations(adminActivityLog, ({ one }) => ({
  admin: one(adminAccounts, { fields: [adminActivityLog.adminId], references: [adminAccounts.id] }),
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

// Collaborative project schemas
export const insertCollaborativeProjectSchema = createInsertSchema(collaborativeProjects).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertProjectCollaboratorSchema = createInsertSchema(projectCollaborators).omit({
  id: true,
  joinedAt: true,
});

export const insertProjectDecisionSchema = createInsertSchema(projectDecisions).omit({
  id: true,
  createdAt: true,
});

export const insertProjectDesignBoardSchema = createInsertSchema(projectDesignBoard).omit({
  id: true,
  createdAt: true,
});

export const insertProjectBudgetItemSchema = createInsertSchema(projectBudgetItems).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertProjectActivitySchema = createInsertSchema(projectActivities).omit({
  id: true,
  createdAt: true,
});

// Types
export type UpsertUser = z.infer<typeof upsertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertBuilder = z.infer<typeof insertBuilderSchema>;
export type Builder = typeof builders.$inferSelect;

export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Order = typeof orders.$inferSelect;

export type PortfolioItem = typeof portfolioItems.$inferSelect;
export type Message = typeof messages.$inferSelect;
export type OrderUpdate = typeof orderUpdates.$inferSelect;
export type Review = typeof reviews.$inferSelect;

// Collaborative project types
export type InsertCollaborativeProject = z.infer<typeof insertCollaborativeProjectSchema>;
export type CollaborativeProject = typeof collaborativeProjects.$inferSelect;

export type InsertProjectCollaborator = z.infer<typeof insertProjectCollaboratorSchema>;
export type ProjectCollaborator = typeof projectCollaborators.$inferSelect;

export type InsertProjectDecision = z.infer<typeof insertProjectDecisionSchema>;
export type ProjectDecision = typeof projectDecisions.$inferSelect;

export type InsertProjectDesignBoard = z.infer<typeof insertProjectDesignBoardSchema>;
export type ProjectDesignBoard = typeof projectDesignBoard.$inferSelect;

export type InsertProjectBudgetItem = z.infer<typeof insertProjectBudgetItemSchema>;
export type ProjectBudgetItem = typeof projectBudgetItems.$inferSelect;

export type InsertProjectActivity = z.infer<typeof insertProjectActivitySchema>;
export type ProjectActivity = typeof projectActivities.$inferSelect;

// Admin schemas
export const insertAdminAccountSchema = createInsertSchema(adminAccounts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  lastLoginAt: true,
});

export const insertFeatureFlagSchema = createInsertSchema(featureFlags).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAdminActivityLogSchema = createInsertSchema(adminActivityLog).omit({
  id: true,
  createdAt: true,
});

export const insertSiteUsageLogSchema = createInsertSchema(siteUsageLog).omit({
  id: true,
  createdAt: true,
});

export const insertAdminTaskSchema = createInsertSchema(adminTasks).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertUsageAnalyticsSchema = createInsertSchema(usageAnalytics).omit({
  id: true,
  createdAt: true,
});

// Admin types
export type InsertAdminAccount = z.infer<typeof insertAdminAccountSchema>;
export type AdminAccount = typeof adminAccounts.$inferSelect;
export type AdminSession = typeof adminSessions.$inferSelect;

export type InsertFeatureFlag = z.infer<typeof insertFeatureFlagSchema>;
export type FeatureFlag = typeof featureFlags.$inferSelect;

export type InsertAdminActivityLog = z.infer<typeof insertAdminActivityLogSchema>;
export type AdminActivityLog = typeof adminActivityLog.$inferSelect;

export type InsertSiteUsageLog = z.infer<typeof insertSiteUsageLogSchema>;
export type SiteUsageLog = typeof siteUsageLog.$inferSelect;

export type InsertAdminTask = z.infer<typeof insertAdminTaskSchema>;
export type AdminTask = typeof adminTasks.$inferSelect;

export type InsertUsageAnalytics = z.infer<typeof insertUsageAnalyticsSchema>;
export type UsageAnalytics = typeof usageAnalytics.$inferSelect;

// Points system relations
export const pointsConfigurationRelations = relations(pointsConfiguration, ({ one }) => ({
  // No direct relations
}));

export const builderIdVerificationRelations = relations(builderIdVerification, ({ one }) => ({
  builder: one(builders, { fields: [builderIdVerification.builderId], references: [builders.id] }),
}));

export const builderPointsRelations = relations(builderPoints, ({ one }) => ({
  builder: one(builders, { fields: [builderPoints.builderId], references: [builders.id] }),
}));

export const builderPointsSummaryRelations = relations(builderPointsSummary, ({ one }) => ({
  builder: one(builders, { fields: [builderPointsSummary.builderId], references: [builders.id] }),
}));

// Collaborative project relations
export const collaborativeProjectsRelations = relations(collaborativeProjects, ({ one, many }) => ({
  owner: one(users, { fields: [collaborativeProjects.ownerId], references: [users.id] }),
  builder: one(builders, { fields: [collaborativeProjects.builderId], references: [builders.id] }),
  collaborators: many(projectCollaborators),
  decisions: many(projectDecisions),
  designBoard: many(projectDesignBoard),
  budgetItems: many(projectBudgetItems),
  activities: many(projectActivities),
}));

export const projectCollaboratorsRelations = relations(projectCollaborators, ({ one }) => ({
  project: one(collaborativeProjects, { fields: [projectCollaborators.projectId], references: [collaborativeProjects.id] }),
  user: one(users, { fields: [projectCollaborators.userId], references: [users.id] }),
}));

export const projectDecisionsRelations = relations(projectDecisions, ({ one }) => ({
  project: one(collaborativeProjects, { fields: [projectDecisions.projectId], references: [collaborativeProjects.id] }),
  creator: one(users, { fields: [projectDecisions.createdBy], references: [users.id] }),
}));

export const projectDesignBoardRelations = relations(projectDesignBoard, ({ one }) => ({
  project: one(collaborativeProjects, { fields: [projectDesignBoard.projectId], references: [collaborativeProjects.id] }),
  addedByUser: one(users, { fields: [projectDesignBoard.addedBy], references: [users.id] }),
}));

export const projectBudgetItemsRelations = relations(projectBudgetItems, ({ one }) => ({
  project: one(collaborativeProjects, { fields: [projectBudgetItems.projectId], references: [collaborativeProjects.id] }),
  addedByUser: one(users, { fields: [projectBudgetItems.addedBy], references: [users.id] }),
}));

export const projectActivitiesRelations = relations(projectActivities, ({ one }) => ({
  project: one(collaborativeProjects, { fields: [projectActivities.projectId], references: [collaborativeProjects.id] }),
  user: one(users, { fields: [projectActivities.userId], references: [users.id] }),
}));

export const pointsRewardsRelations = relations(pointsRewards, ({ many }) => ({
  redemptions: many(pointsRedemptions),
}));

export const pointsRedemptionsRelations = relations(pointsRedemptions, ({ one }) => ({
  builder: one(builders, { fields: [pointsRedemptions.builderId], references: [builders.id] }),
  reward: one(pointsRewards, { fields: [pointsRedemptions.rewardId], references: [pointsRewards.id] }),
}));

export const builderVotesRelations = relations(builderVotes, ({ many }) => ({
  responses: many(builderVoteResponses),
}));

export const builderVoteResponsesRelations = relations(builderVoteResponses, ({ one }) => ({
  vote: one(builderVotes, { fields: [builderVoteResponses.voteId], references: [builderVotes.voteId] }),
  builder: one(builders, { fields: [builderVoteResponses.builderId], references: [builders.id] }),
}));

// Vesting schedule relations
export const vestingSchedulesRelations = relations(vestingSchedules, ({ many }) => ({
  assignments: many(builderVestingAssignments),
}));

export const builderVestingAssignmentsRelations = relations(builderVestingAssignments, ({ one }) => ({
  builder: one(builders, { fields: [builderVestingAssignments.builderId], references: [builders.id] }),
  vestingSchedule: one(vestingSchedules, { fields: [builderVestingAssignments.vestingScheduleId], references: [vestingSchedules.id] }),
}));

// Points system type exports
export type PointsConfiguration = typeof pointsConfiguration.$inferSelect;
export type InsertPointsConfiguration = typeof pointsConfiguration.$inferInsert;

export type BuilderIdVerification = typeof builderIdVerification.$inferSelect;
export type InsertBuilderIdVerification = typeof builderIdVerification.$inferInsert;

export type BuilderPoints = typeof builderPoints.$inferSelect;
export type InsertBuilderPoints = typeof builderPoints.$inferInsert;

export type BuilderPointsSummary = typeof builderPointsSummary.$inferSelect;
export type InsertBuilderPointsSummary = typeof builderPointsSummary.$inferInsert;

export type PointsRewards = typeof pointsRewards.$inferSelect;
export type InsertPointsRewards = typeof pointsRewards.$inferInsert;

export type PointsRedemptions = typeof pointsRedemptions.$inferSelect;
export type InsertPointsRedemptions = typeof pointsRedemptions.$inferInsert;

export type BuilderVotes = typeof builderVotes.$inferSelect;
export type InsertBuilderVotes = typeof builderVotes.$inferInsert;

export type BuilderVoteResponses = typeof builderVoteResponses.$inferSelect;
export type InsertBuilderVoteResponses = typeof builderVoteResponses.$inferInsert;

export type VestingSchedule = typeof vestingSchedules.$inferSelect;
export type InsertVestingSchedule = typeof vestingSchedules.$inferInsert;

export type BuilderVestingAssignment = typeof builderVestingAssignments.$inferSelect;
export type InsertBuilderVestingAssignment = typeof builderVestingAssignments.$inferInsert;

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

// Additional insert schemas
export type InsertPortfolioItem = z.infer<typeof insertPortfolioItemSchema>;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type InsertOrderUpdate = z.infer<typeof insertOrderUpdateSchema>;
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

// (Message type already defined above)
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

// Points System Schema Definitions
export const insertBuilderIdVerificationSchema = createInsertSchema(builderIdVerification).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPointsConfigurationSchema = createInsertSchema(pointsConfiguration).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertBuilderPointsSchema = createInsertSchema(builderPoints).omit({
  id: true,
  createdAt: true,
});

export const insertBuilderPointsSummarySchema = createInsertSchema(builderPointsSummary).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPointsRewardsSchema = createInsertSchema(pointsRewards).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPointsRedemptionsSchema = createInsertSchema(pointsRedemptions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertBuilderVotesSchema = createInsertSchema(builderVotes).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertBuilderVoteResponsesSchema = createInsertSchema(builderVoteResponses).omit({
  id: true,
  createdAt: true,
});

// Additional Points System Insert Types (with Zod validation)
export type InsertBuilderIdVerificationZod = z.infer<typeof insertBuilderIdVerificationSchema>;
export type InsertPointsConfigurationZod = z.infer<typeof insertPointsConfigurationSchema>;
export type InsertBuilderPointsZod = z.infer<typeof insertBuilderPointsSchema>;
export type InsertBuilderPointsSummaryZod = z.infer<typeof insertBuilderPointsSummarySchema>;
export type InsertPointsRewardsZod = z.infer<typeof insertPointsRewardsSchema>;
export type InsertPointsRedemptionsZod = z.infer<typeof insertPointsRedemptionsSchema>;
export type InsertBuilderVotesZod = z.infer<typeof insertBuilderVotesSchema>;
export type InsertBuilderVoteResponsesZod = z.infer<typeof insertBuilderVoteResponsesSchema>;

// ============= SUPPLIER SYSTEM TABLES =============

// Supplier profiles - extends builder functionality
export const suppliers = pgTable("suppliers", {
  id: serial("id").primaryKey(),
  builderId: integer("builder_id").references(() => builders.id, { onDelete: "cascade" }).notNull(),
  businessName: varchar("business_name").notNull(),
  businessAddress: varchar("business_address"),
  businessPhone: varchar("business_phone"),
  businessEmail: varchar("business_email"),
  bio: text("bio"),
  specialties: text("specialties").array(), // Wood types, hardware, upholstery, etc.
  locationRadius: integer("location_radius").default(50), // Service radius in miles
  verified: boolean("verified").default(false),
  isActive: boolean("is_active").default(true),
  status: varchar("status").notNull().default("pending"), // "pending", "approved", "rejected"
  licenseNumber: varchar("license_number"),
  taxId: varchar("tax_id"),
  minimumOrderAmount: decimal("minimum_order_amount", { precision: 10, scale: 2 }),
  leadTime: integer("lead_time_days").default(7), // Default lead time in days
  adminNotes: text("admin_notes"),
  approvedAt: timestamp("approved_at"),
  approvedBy: integer("approved_by"), // Admin who approved
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Material categories for standardization
export const materialCategories = pgTable("material_categories", {
  id: serial("id").primaryKey(),
  name: varchar("name").notNull().unique(), // "Wood", "Hardware", "Fabric", "Metal", etc.
  description: text("description"),
  parentId: integer("parent_id").references(() => materialCategories.id), // For subcategories
  specifications: jsonb("specifications"), // Expected properties for this category
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Standardized materials database
export const materials = pgTable("materials", {
  id: serial("id").primaryKey(),
  categoryId: integer("category_id").references(() => materialCategories.id).notNull(),
  name: varchar("name").notNull(), // "Oak Wood", "Brass Hinges", etc.
  description: text("description"),
  specifications: jsonb("specifications"), // Dimensions, grades, finishes, etc.
  units: varchar("units").notNull(), // "board_feet", "linear_feet", "pieces", "pounds", etc.
  standardPrice: decimal("standard_price", { precision: 10, scale: 2 }), // Reference price
  isStandardized: boolean("is_standardized").default(true), // Platform-standardized vs custom
  createdBy: integer("created_by"), // Admin or supplier who created
  createdAt: timestamp("created_at").defaultNow(),
});

// Supplier inventory - what each supplier has in stock
export const supplierInventory = pgTable("supplier_inventory", {
  id: serial("id").primaryKey(),
  supplierId: integer("supplier_id").references(() => suppliers.id, { onDelete: "cascade" }).notNull(),
  materialId: integer("material_id").references(() => materials.id).notNull(),
  quantityInStock: decimal("quantity_in_stock", { precision: 10, scale: 3 }).notNull(),
  quantityReserved: decimal("quantity_reserved", { precision: 10, scale: 3 }).default("0"),
  procurementCost: decimal("procurement_cost", { precision: 10, scale: 2 }).notNull(),
  listingPrice: decimal("listing_price", { precision: 10, scale: 2 }).notNull(),
  minimumOrderQuantity: decimal("minimum_order_quantity", { precision: 10, scale: 3 }).default("1"),
  leadTimeDays: integer("lead_time_days").default(0), // 0 = in stock
  condition: varchar("condition").default("new"), // "new", "used", "refurbished"
  location: varchar("location"), // Warehouse/storage location
  notes: text("notes"),
  imageUrls: text("image_urls").array(),
  verificationStatus: varchar("verification_status").default("pending"), // "pending", "verified", "rejected"
  verifiedBy: integer("verified_by"), // Admin who verified
  verifiedAt: timestamp("verified_at"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Builder's personal material inventory
export const builderMaterials = pgTable("builder_materials", {
  id: serial("id").primaryKey(),
  builderId: integer("builder_id").references(() => builders.id, { onDelete: "cascade" }).notNull(),
  materialId: integer("material_id").references(() => materials.id).notNull(),
  quantityOnHand: decimal("quantity_on_hand", { precision: 10, scale: 3 }).notNull(),
  averageCost: decimal("average_cost", { precision: 10, scale: 2 }),
  location: varchar("location"), // Shop, storage, etc.
  condition: varchar("condition").default("new"),
  purchaseDate: date("purchase_date"),
  supplierName: varchar("supplier_name"), // Where it was purchased
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Material requirements for orders
export const orderMaterials = pgTable("order_materials", {
  id: serial("id").primaryKey(),
  orderId: uuid("order_id").references(() => orders.id, { onDelete: "cascade" }).notNull(),
  materialId: integer("material_id").references(() => materials.id).notNull(),
  quantityNeeded: decimal("quantity_needed", { precision: 10, scale: 3 }).notNull(),
  quantitySecured: decimal("quantity_secured", { precision: 10, scale: 3 }).default("0"),
  estimatedCost: decimal("estimated_cost", { precision: 10, scale: 2 }),
  actualCost: decimal("actual_cost", { precision: 10, scale: 2 }),
  source: varchar("source"), // "owned", "supplier", "purchase"
  sourceId: integer("source_id"), // Reference to supplier or builder material
  status: varchar("status").default("needed"), // "needed", "sourced", "ordered", "received"
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Material purchase orders between builders and suppliers
export const materialOrders = pgTable("material_orders", {
  id: uuid("id").primaryKey().defaultRandom(),
  builderId: integer("builder_id").references(() => builders.id, { onDelete: "cascade" }).notNull(),
  supplierId: integer("supplier_id").references(() => suppliers.id, { onDelete: "cascade" }).notNull(),
  orderNumber: varchar("order_number").notNull().unique(),
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(),
  status: varchar("status").default("pending"), // "pending", "confirmed", "fulfilled", "cancelled"
  requestedDeliveryDate: date("requested_delivery_date"),
  actualDeliveryDate: date("actual_delivery_date"),
  deliveryAddress: text("delivery_address"),
  paymentTerms: varchar("payment_terms").default("net_30"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Individual items in material orders
export const materialOrderItems = pgTable("material_order_items", {
  id: serial("id").primaryKey(),
  materialOrderId: uuid("material_order_id").references(() => materialOrders.id, { onDelete: "cascade" }).notNull(),
  inventoryId: integer("inventory_id").references(() => supplierInventory.id).notNull(),
  quantityOrdered: decimal("quantity_ordered", { precision: 10, scale: 3 }).notNull(),
  unitPrice: decimal("unit_price", { precision: 10, scale: 2 }).notNull(),
  lineTotal: decimal("line_total", { precision: 10, scale: 2 }).notNull(),
  quantityReceived: decimal("quantity_received", { precision: 10, scale: 3 }).default("0"),
  createdAt: timestamp("created_at").defaultNow(),
});

// ============= SUPPLIER SYSTEM RELATIONSHIPS =============

export const suppliersRelations = relations(suppliers, ({ one, many }) => ({
  builder: one(builders, {
    fields: [suppliers.builderId],
    references: [builders.id],
  }),
  inventory: many(supplierInventory),
  materialOrders: many(materialOrders),
}));

export const materialCategoriesRelations = relations(materialCategories, ({ one, many }) => ({
  parent: one(materialCategories, {
    fields: [materialCategories.parentId],
    references: [materialCategories.id],
  }),
  children: many(materialCategories),
  materials: many(materials),
}));

export const materialsRelations = relations(materials, ({ one, many }) => ({
  category: one(materialCategories, {
    fields: [materials.categoryId],
    references: [materialCategories.id],
  }),
  supplierInventory: many(supplierInventory),
  builderMaterials: many(builderMaterials),
  orderMaterials: many(orderMaterials),
}));

export const supplierInventoryRelations = relations(supplierInventory, ({ one, many }) => ({
  supplier: one(suppliers, {
    fields: [supplierInventory.supplierId],
    references: [suppliers.id],
  }),
  material: one(materials, {
    fields: [supplierInventory.materialId],
    references: [materials.id],
  }),
  orderItems: many(materialOrderItems),
}));

export const builderMaterialsRelations = relations(builderMaterials, ({ one }) => ({
  builder: one(builders, {
    fields: [builderMaterials.builderId],
    references: [builders.id],
  }),
  material: one(materials, {
    fields: [builderMaterials.materialId],
    references: [materials.id],
  }),
}));

export const orderMaterialsRelations = relations(orderMaterials, ({ one }) => ({
  order: one(orders, {
    fields: [orderMaterials.orderId],
    references: [orders.id],
  }),
  material: one(materials, {
    fields: [orderMaterials.materialId],
    references: [materials.id],
  }),
}));

export const materialOrdersRelations = relations(materialOrders, ({ one, many }) => ({
  builder: one(builders, {
    fields: [materialOrders.builderId],
    references: [builders.id],
  }),
  supplier: one(suppliers, {
    fields: [materialOrders.supplierId],
    references: [suppliers.id],
  }),
  items: many(materialOrderItems),
}));

export const materialOrderItemsRelations = relations(materialOrderItems, ({ one }) => ({
  materialOrder: one(materialOrders, {
    fields: [materialOrderItems.materialOrderId],
    references: [materialOrders.id],
  }),
  inventory: one(supplierInventory, {
    fields: [materialOrderItems.inventoryId],
    references: [supplierInventory.id],
  }),
}));

// ============= SUPPLIER SYSTEM SCHEMAS =============

export const insertSupplierSchema = createInsertSchema(suppliers).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  approvedAt: true,
});

export const insertMaterialCategorySchema = createInsertSchema(materialCategories).omit({
  id: true,
  createdAt: true,
});

export const insertMaterialSchema = createInsertSchema(materials).omit({
  id: true,
  createdAt: true,
});

export const insertSupplierInventorySchema = createInsertSchema(supplierInventory).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  verifiedAt: true,
});

export const insertBuilderMaterialSchema = createInsertSchema(builderMaterials).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertOrderMaterialSchema = createInsertSchema(orderMaterials).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMaterialOrderSchema = createInsertSchema(materialOrders).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMaterialOrderItemSchema = createInsertSchema(materialOrderItems).omit({
  id: true,
  createdAt: true,
});

// ============= SUPPLIER SYSTEM TYPES =============

export type Supplier = typeof suppliers.$inferSelect;
export type InsertSupplier = z.infer<typeof insertSupplierSchema>;

export type MaterialCategory = typeof materialCategories.$inferSelect;
export type InsertMaterialCategory = z.infer<typeof insertMaterialCategorySchema>;

export type Material = typeof materials.$inferSelect;
export type InsertMaterial = z.infer<typeof insertMaterialSchema>;

export type SupplierInventory = typeof supplierInventory.$inferSelect;
export type InsertSupplierInventory = z.infer<typeof insertSupplierInventorySchema>;

export type BuilderMaterial = typeof builderMaterials.$inferSelect;
export type InsertBuilderMaterial = z.infer<typeof insertBuilderMaterialSchema>;

export type OrderMaterial = typeof orderMaterials.$inferSelect;
export type InsertOrderMaterial = z.infer<typeof insertOrderMaterialSchema>;

export type MaterialOrder = typeof materialOrders.$inferSelect;
export type InsertMaterialOrder = z.infer<typeof insertMaterialOrderSchema>;

export type MaterialOrderItem = typeof materialOrderItems.$inferSelect;
export type InsertMaterialOrderItem = z.infer<typeof insertMaterialOrderItemSchema>;

// ======== SECURITY & AUDIT SYSTEM ========

// Role management system for granular permissions
export const roles = pgTable("roles", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 50 }).unique().notNull(),
  displayName: varchar("display_name", { length: 100 }).notNull(),
  description: text("description"),
  permissions: text("permissions").array(), // Array of permission strings
  isSystem: boolean("is_system").default(false), // System roles can't be deleted
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_roles_name").on(table.name),
  index("idx_roles_active").on(table.isActive),
]);

// User role assignments
export const userRoles = pgTable("user_roles", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  roleId: integer("role_id").references(() => roles.id, { onDelete: "cascade" }).notNull(),
  assignedBy: integer("assigned_by").references(() => users.id).notNull(),
  assignedAt: timestamp("assigned_at").defaultNow(),
  expiresAt: timestamp("expires_at"), // Optional role expiration
  isActive: boolean("is_active").default(true),
}, (table) => [
  index("idx_user_roles_user_id").on(table.userId),
  index("idx_user_roles_role_id").on(table.roleId),
  index("idx_user_roles_active").on(table.isActive),
]);

// Comprehensive audit logging for sensitive operations
export const auditLogs = pgTable("audit_logs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id), // Can be null for system actions
  userEmail: varchar("user_email"), // Cached for better reporting
  action: varchar("action", { length: 100 }).notNull(), // CREATE, UPDATE, DELETE, LOGIN, LOGOUT, etc.
  resource: varchar("resource", { length: 100 }).notNull(), // users, builders, orders, etc.
  resourceId: varchar("resource_id"), // ID of the affected resource
  oldValues: jsonb("old_values"), // Previous state for updates
  newValues: jsonb("new_values"), // New state for updates
  metadata: jsonb("metadata"), // Additional context (IP, user agent, etc.)
  severity: varchar("severity", { length: 20 }).default("info"), // info, warning, error, critical
  ipAddress: varchar("ip_address"),
  userAgent: text("user_agent"),
  sessionId: varchar("session_id"),
  success: boolean("success").default(true),
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_audit_logs_user_id").on(table.userId),
  index("idx_audit_logs_action").on(table.action),
  index("idx_audit_logs_resource").on(table.resource),
  index("idx_audit_logs_created_at").on(table.createdAt),
  index("idx_audit_logs_severity").on(table.severity),
  index("idx_audit_logs_ip").on(table.ipAddress),
]);

// Security sessions for tracking user sessions and enabling remote logout
export const securitySessions = pgTable("security_sessions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  sessionToken: varchar("session_token", { length: 255 }).unique().notNull(),
  deviceInfo: jsonb("device_info"), // Browser, OS, etc.
  ipAddress: varchar("ip_address"),
  location: varchar("location"), // Geo-location if available
  isActive: boolean("is_active").default(true),
  lastActiveAt: timestamp("last_active_at").defaultNow(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_security_sessions_user_id").on(table.userId),
  index("idx_security_sessions_token").on(table.sessionToken),
  index("idx_security_sessions_active").on(table.isActive),
  index("idx_security_sessions_expires").on(table.expiresAt),
]);

// Two-Factor Authentication backup codes
export const twoFactorBackupCodes = pgTable("two_factor_backup_codes", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  code: varchar("code", { length: 10 }).notNull(),
  isUsed: boolean("is_used").default(false),
  usedAt: timestamp("used_at"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_2fa_backup_user_id").on(table.userId),
  index("idx_2fa_backup_code").on(table.code),
]);

// Security incidents and alerts
export const securityIncidents = pgTable("security_incidents", {
  id: serial("id").primaryKey(),
  type: varchar("type", { length: 50 }).notNull(), // failed_login, suspicious_activity, data_breach, etc.
  severity: varchar("severity", { length: 20 }).notNull(), // low, medium, high, critical
  userId: integer("user_id").references(() => users.id),
  ipAddress: varchar("ip_address"),
  userAgent: text("user_agent"),
  description: text("description").notNull(),
  metadata: jsonb("metadata"),
  status: varchar("status", { length: 20 }).default("open"), // open, investigating, resolved, false_positive
  assignedTo: integer("assigned_to").references(() => users.id),
  resolvedAt: timestamp("resolved_at"),
  resolvedBy: integer("resolved_by").references(() => users.id),
  resolutionNotes: text("resolution_notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_incidents_type").on(table.type),
  index("idx_incidents_severity").on(table.severity),
  index("idx_incidents_status").on(table.status),
  index("idx_incidents_created_at").on(table.createdAt),
]);

// Performance monitoring and caching system
export const performanceMetrics = pgTable("performance_metrics", {
  id: serial("id").primaryKey(),
  endpoint: varchar("endpoint", { length: 200 }).notNull(),
  method: varchar("method", { length: 10 }).notNull(),
  responseTime: integer("response_time").notNull(), // milliseconds
  statusCode: integer("status_code").notNull(),
  userId: integer("user_id").references(() => users.id),
  userAgent: text("user_agent"),
  ipAddress: varchar("ip_address"),
  timestamp: timestamp("timestamp").defaultNow(),
}, (table) => [
  index("idx_perf_endpoint").on(table.endpoint),
  index("idx_perf_timestamp").on(table.timestamp),
  index("idx_perf_status").on(table.statusCode),
]);

// Cache management for performance optimization
export const cacheEntries = pgTable("cache_entries", {
  id: serial("id").primaryKey(),
  cacheKey: varchar("cache_key", { length: 255 }).unique().notNull(),
  data: jsonb("data").notNull(),
  ttl: integer("ttl").notNull(), // Time to live in seconds
  tags: text("tags").array(), // For cache invalidation by groups
  hitCount: integer("hit_count").default(0),
  lastAccessed: timestamp("last_accessed").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
  expiresAt: timestamp("expires_at").notNull(),
}, (table) => [
  index("idx_cache_key").on(table.cacheKey),
  index("idx_cache_tags").on(table.tags),
  index("idx_cache_expires").on(table.expiresAt),
]);

// Type exports for security system
export type Role = typeof roles.$inferSelect;
export type InsertRole = typeof roles.$inferInsert;

export type UserRole = typeof userRoles.$inferSelect;
export type InsertUserRole = typeof userRoles.$inferInsert;

export type AuditLog = typeof auditLogs.$inferSelect;
export type InsertAuditLog = typeof auditLogs.$inferInsert;

export type SecuritySession = typeof securitySessions.$inferSelect;
export type InsertSecuritySession = typeof securitySessions.$inferInsert;

export type TwoFactorBackupCode = typeof twoFactorBackupCodes.$inferSelect;
export type InsertTwoFactorBackupCode = typeof twoFactorBackupCodes.$inferInsert;

export type SecurityIncident = typeof securityIncidents.$inferSelect;
export type InsertSecurityIncident = typeof securityIncidents.$inferInsert;

export type PerformanceMetric = typeof performanceMetrics.$inferSelect;
export type InsertPerformanceMetric = typeof performanceMetrics.$inferInsert;

export type CacheEntry = typeof cacheEntries.$inferSelect;
export type InsertCacheEntry = typeof cacheEntries.$inferInsert;
