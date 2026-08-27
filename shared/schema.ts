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

// Session storage table - mandatory for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid", { length: 255 }).primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 255 }).unique().notNull(),
  auth0Id: varchar("auth0_id", { length: 255 }).unique(), // Auth0 user ID
  firstName: varchar("first_name", { length: 100 }),
  lastName: varchar("last_name", { length: 100 }),
  profileImageUrl: varchar("profile_image_url", { length: 1000 }),
  userType: varchar("user_type", { length: 50 }).notNull().default("buyer"), // "buyer", "builder", "supplier", or "makerspace"
  stripeCustomerId: varchar("stripe_customer_id", { length: 255 }),
  isAdmin: boolean("is_admin").default(false), // Admin role flag
  password: varchar("password", { length: 255 }), // For custom auth fallback (optional)
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Builder profiles
export const builders = pgTable("builders", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  businessName: varchar("business_name", { length: 255 }),
  bio: text("bio"),
  specialties: text("specialties").array(),
  location: varchar("location", { length: 255 }).notNull(),
  zipCode: varchar("zip_code", { length: 20 }).notNull(),
  region: varchar("region", { length: 100 }),
  nearestCity: varchar("nearest_city", { length: 100 }),
  latitude: decimal("latitude", { precision: 10, scale: 8 }),
  longitude: decimal("longitude", { precision: 11, scale: 8 }),
  hourlyRate: decimal("hourly_rate", { precision: 12, scale: 2 }),
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0"),
  reviewCount: integer("review_count").default(0),
  maturity: varchar("maturity", { length: 50 }).notNull().default("Professional"), // Expert, Professional, Amateur, Hobbyist
  aliasName: varchar("alias_name", { length: 255 }),                   // Public name shown when builder is unverified
  listed: boolean("listed").notNull().default(false),                   // Builder opted-in to being listed on site
  verified: boolean("verified").default(false),
  isActive: boolean("is_active").default(true),
  status: varchar("status", { length: 50 }).notNull().default("identified"), // "identified" (pre-built), "verified" (approved), "pending_claim" (claim submitted), "pending_new" (new application)
  claimedAt: timestamp("claimed_at"),
  claimedBy: varchar("claimed_by", { length: 255 }).references(() => users.id),
  instagramUrl: varchar("instagram_url", { length: 500 }),
  facebookUrl: varchar("facebook_url", { length: 500 }),
  pinterestUrl: varchar("pinterest_url", { length: 500 }),
  tiktokUrl: varchar("tiktok_url", { length: 500 }),
  etsyUrl: varchar("etsy_url", { length: 500 }),
  furnitureCategories: text("furniture_categories").array(),
  builderCapabilities: text("builder_capabilities").array(),
  foundedYear: integer("founded_year"),
  businessPhone: varchar("business_phone", { length: 50 }),
  businessAddress: varchar("business_address", { length: 500 }),
  websiteUrl: varchar("website_url", { length: 500 }),
  additionalInfo: text("additional_info"),
  adminNotes: text("admin_notes"),
  lastReviewDate: timestamp("last_review_date"),
  lastReviewComments: text("last_review_comments"),
  lastAgentReview: timestamp("last_agent_review"),
  agentNotes: text("agent_notes"),
  yearsExperience: integer("years_experience"),
  totalPiecesMade: integer("total_pieces_made"),
  estimatedLeadTimeWeeks: integer("estimated_lead_time_weeks"),
  verificationIdentityStatus: varchar("verification_identity_status", { length: 30 }).default("not_provided"),
  verificationWorkSamplesStatus: varchar("verification_work_samples_status", { length: 30 }).default("not_provided"),
  verificationReferencesStatus: varchar("verification_references_status", { length: 30 }).default("not_provided"),
  verificationInsuranceStatus: varchar("verification_insurance_status", { length: 30 }).default("not_provided"),
  verificationLicenseStatus: varchar("verification_license_status", { length: 30 }).default("not_provided"),
  verificationInsuranceLabel: varchar("verification_insurance_label", { length: 255 }),
  verificationLicenseLabel: varchar("verification_license_label", { length: 255 }),
  verificationReviewedAt: timestamp("verification_reviewed_at"),
  verificationReviewedBy: varchar("verification_reviewed_by", { length: 255 }),
  isDisabled: boolean("is_disabled").default(false), // Admin control: completely disable builder from all results
  disabledReason: text("disabled_reason"), // Admin notes on why builder was disabled
  disabledAt: timestamp("disabled_at"), // When builder was disabled
  disabledBy: integer("disabled_by"), // Which admin disabled the builder
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Portfolio items
export const portfolioItems = pgTable("portfolio_items", {
  id: serial("id").primaryKey(),
  builderId: integer("builder_id").references(() => builders.id, { onDelete: "cascade" }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  imageUrl: varchar("image_url", { length: 1000 }).notNull(),
  category: varchar("category", { length: 100 }),
  materials: text("materials").array(),
  price: decimal("price", { precision: 12, scale: 2 }),
  // Past-work import provenance
  sourceType: varchar("source_type", { length: 50 }).default("upload"),      // upload | instagram | website | manual
  sourceUrl: varchar("source_url", { length: 1000 }),                         // original URL if imported
  builtViaPlatform: boolean("built_via_platform").default(false),             // true = came through platform; false = pre-platform
  yearBuilt: integer("year_built"),
  additionalImages: text("additional_images").array(),                         // extra image URLs for this piece
  aiMetadata: jsonb("ai_metadata").$type<Record<string, any>>(),              // raw AI extraction result
  createdAt: timestamp("created_at").defaultNow(),
});

// Furniture requests/orders  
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
  // Structured commission parameters — required for dataset export
  parameters: jsonb("parameters").$type<{
    zipCode?: string;
    items?: Array<Record<string, any>>;
    widthIn?: number;
    heightIn?: number;
    depthIn?: number;
    woodSpecies?: string;
    finish?: string;
    options?: string[];
    targetBudget?: number;
  }>(),
  imageUrls: text("image_urls").array(),
  // 9-state lifecycle: draft → submitted → quoted → deposit_pending → in_progress → ready_to_ship → delivered → completed (+ cancelled)
  status: varchar("status", { length: 50 }).notNull().default("submitted"),
  // Production tracking — feeds labor-hour baseline
  productionMinutes: integer("production_minutes"),
  quotedPrice: decimal("quoted_price", { precision: 12, scale: 2 }),
  finalPrice: decimal("final_price", { precision: 12, scale: 2 }),
  estimatedCompletion: timestamp("estimated_completion"),
  actualCompletion: timestamp("actual_completion"),
  handshakeAt: timestamp("handshake_at"),            // Set when buyer accepts a quote
  invitedBuilderId: integer("invited_builder_id").references(() => builders.id), // buyer-requested builder
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Buyer or builder concerns are held for human admin review; they never change an order state automatically.
export const orderDisputes = pgTable("order_disputes", {
  id: serial("id").primaryKey(),
  orderId: uuid("order_id").references(() => orders.id, { onDelete: "cascade" }).notNull(),
  // Auth provider subjects are opaque strings; do not FK this to legacy users.id.
  reporterId: varchar("reporter_id", { length: 255 }).notNull(),
  reason: varchar("reason", { length: 100 }).notNull(),
  details: text("details").notNull(),
  status: varchar("status", { length: 30 }).notNull().default("open"),
  adminNotes: text("admin_notes"),
  reviewedAt: timestamp("reviewed_at"),
  reviewedBy: varchar("reviewed_by", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Internal history for a concern. The buyer sees safe status updates; private staff notes stay private.
export const orderDisputeEvents = pgTable("order_dispute_events", {
  id: serial("id").primaryKey(),
  disputeId: integer("dispute_id").references(() => orderDisputes.id, { onDelete: "cascade" }).notNull(),
  actorType: varchar("actor_type", { length: 30 }).notNull(),
  actorId: varchar("actor_id", { length: 255 }),
  eventType: varchar("event_type", { length: 50 }).notNull(),
  note: text("note"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Private evidence submitted by builders for insurance or licence review.
export const builderVerificationEvidence = pgTable("builder_verification_evidence", {
  id: serial("id").primaryKey(),
  builderId: integer("builder_id").references(() => builders.id, { onDelete: "cascade" }).notNull(),
  submittedBy: varchar("submitted_by", { length: 255 }).notNull(),
  evidenceType: varchar("evidence_type", { length: 30 }).notNull(),
  label: varchar("label", { length: 255 }),
  fileUrl: varchar("file_url", { length: 1000 }),
  status: varchar("status", { length: 30 }).notNull().default("in_review"),
  adminNotes: text("admin_notes"),
  reviewedAt: timestamp("reviewed_at"),
  reviewedBy: varchar("reviewed_by", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Formal quotes submitted by builders
export const quotes = pgTable("quotes", {
  id: serial("id").primaryKey(),
  orderId: uuid("order_id").references(() => orders.id, { onDelete: "cascade" }).notNull(),
  builderId: integer("builder_id").references(() => builders.id, { onDelete: "cascade" }).notNull(),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  depositPct: integer("deposit_pct").notNull().default(50), // percent of amount required as deposit
  leadTimeWeeks: integer("lead_time_weeks"),
  notes: text("notes"),
  status: varchar("status", { length: 50 }).notNull().default("pending"), // pending, accepted, declined
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Server-authoritative payment checkpoints generated from an accepted quote.
export const orderPaymentCheckpoints = pgTable("order_payment_checkpoints", {
  id: serial("id").primaryKey(),
  orderId: uuid("order_id").references(() => orders.id, { onDelete: "cascade" }).notNull(),
  quoteId: integer("quote_id").references(() => quotes.id, { onDelete: "cascade" }).notNull(),
  checkpointKey: varchar("checkpoint_key", { length: 30 }).notNull(),
  amountCents: integer("amount_cents").notNull(),
  currency: varchar("currency", { length: 3 }).notNull().default("usd"),
  status: varchar("status", { length: 30 }).notNull().default("pending"),
  stripePaymentIntentId: varchar("stripe_payment_intent_id", { length: 255 }).unique(),
  paidAt: timestamp("paid_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Milestone updates posted by builders during production
export const milestones = pgTable("milestones", {
  id: serial("id").primaryKey(),
  orderId: uuid("order_id").references(() => orders.id, { onDelete: "cascade" }).notNull(),
  builderId: integer("builder_id").references(() => builders.id, { onDelete: "cascade" }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  note: text("note"),
  photoUrl: varchar("photo_url", { length: 1000 }),
  stage: varchar("stage", { length: 50 }),  // rough_lumber | milling | joinery | shaping | finish | assembly
  createdAt: timestamp("created_at").defaultNow(),
});

// In-app notifications for buyers on status changes
export const buyerNotifications = pgTable("buyer_notifications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  orderId: uuid("order_id").references(() => orders.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 255 }).notNull(),
  message: text("message").notNull(),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Order updates/progress tracking
export const orderUpdates = pgTable("order_updates", {
  id: serial("id").primaryKey(),
  orderId: uuid("order_id").references(() => orders.id, { onDelete: "cascade" }).notNull(),
  senderId: varchar("sender_id", { length: 255 }).references(() => users.id, { onDelete: "cascade" }).notNull(),
  message: text("message").notNull(),
  imageUrls: text("image_urls").array(),
  milestone: varchar("milestone", { length: 100 }), // materials_ordered, construction_started, ready_for_delivery, etc.
  createdAt: timestamp("created_at").defaultNow(),
});

// Collaborative Projects - New feature for group furniture planning
export const collaborativeProjects = pgTable("collaborative_projects", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  ownerId: varchar("owner_id", { length: 255 }).references(() => users.id, { onDelete: "cascade" }).notNull(),
  builderId: integer("builder_id").references(() => builders.id, { onDelete: "set null" }),
  status: varchar("status", { length: 50 }).notNull().default("planning"), // planning, in_progress, completed, cancelled
  budget: decimal("budget", { precision: 12, scale: 2 }),
  estimatedBudget: decimal("estimated_budget", { precision: 12, scale: 2 }),
  currentPhase: varchar("current_phase", { length: 100 }).default("consultation"), // consultation, design_planning, material_selection, building_process, delivery_setup
  progressPercentage: integer("progress_percentage").default(0),
  timeline: jsonb("timeline"), // Array of project phases with dates and status
  specifications: jsonb("specifications"), // Detailed project specs (dimensions, materials, etc.)
  inviteCode: varchar("invite_code", { length: 100 }).unique(), // For sharing project with collaborators
  settings: jsonb("settings").default('{}'), // Project-specific settings
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Project Collaborators - People involved in collaborative projects
export const projectCollaborators = pgTable("project_collaborators", {
  id: serial("id").primaryKey(),
  projectId: uuid("project_id").references(() => collaborativeProjects.id, { onDelete: "cascade" }).notNull(),
  userId: varchar("user_id", { length: 255 }).references(() => users.id, { onDelete: "cascade" }).notNull(),
  role: varchar("role", { length: 50 }).notNull().default("collaborator"), // owner, builder, designer, collaborator
  permissions: jsonb("permissions").default('{"view": true, "comment": true, "vote": true}'),
  joinedAt: timestamp("joined_at").defaultNow(),
});

// Project Decisions - Voting system for collaborative decisions
export const projectDecisions = pgTable("project_decisions", {
  id: serial("id").primaryKey(),
  projectId: uuid("project_id").references(() => collaborativeProjects.id, { onDelete: "cascade" }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  options: jsonb("options").notNull(), // Array of decision options
  votes: jsonb("votes").default('{}'), // Object mapping userId to voted option
  status: varchar("status", { length: 50 }).default("voting"), // voting, decided, archived
  decidedOption: varchar("decided_option", { length: 255 }),
  deadline: timestamp("deadline"),
  createdBy: varchar("created_by", { length: 255 }).references(() => users.id, { onDelete: "cascade" }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Project Design Board - Inspiration and design elements
export const projectDesignBoard = pgTable("project_design_board", {
  id: serial("id").primaryKey(),
  projectId: uuid("project_id").references(() => collaborativeProjects.id, { onDelete: "cascade" }).notNull(),
  type: varchar("type", { length: 50 }).notNull(), // "inspiration", "reference", "spec", "model"
  title: varchar("title", { length: 255 }),
  description: text("description"),
  imageUrl: varchar("image_url", { length: 1000 }),
  fileUrl: varchar("file_url", { length: 1000 }),
  metadata: jsonb("metadata"), // Additional data like dimensions, colors, etc.
  addedBy: varchar("added_by", { length: 255 }).references(() => users.id, { onDelete: "cascade" }).notNull(),
  tags: text("tags").array(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Project Budget Items - Detailed budget tracking
export const projectBudgetItems = pgTable("project_budget_items", {
  id: serial("id").primaryKey(),
  projectId: uuid("project_id").references(() => collaborativeProjects.id, { onDelete: "cascade" }).notNull(),
  category: varchar("category", { length: 100 }).notNull(), // "design", "materials", "labor", "delivery", "other"
  item: varchar("item", { length: 255 }).notNull(),
  estimatedCost: decimal("estimated_cost", { precision: 12, scale: 2 }),
  actualCost: decimal("actual_cost", { precision: 12, scale: 2 }),
  status: varchar("status", { length: 50 }).default("estimated"), // estimated, quoted, approved, paid
  notes: text("notes"),
  addedBy: varchar("added_by", { length: 255 }).references(() => users.id, { onDelete: "cascade" }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Project Timeline Activities - Activity feed for collaborative projects
export const projectActivities = pgTable("project_activities", {
  id: serial("id").primaryKey(),
  projectId: uuid("project_id").references(() => collaborativeProjects.id, { onDelete: "cascade" }).notNull(),
  userId: varchar("user_id", { length: 255 }).references(() => users.id, { onDelete: "cascade" }).notNull(),
  activityType: varchar("activity_type", { length: 50 }).notNull(), // "created", "joined", "voted", "added_design", "updated_budget", "comment", "phase_change"
  description: text("description").notNull(),
  metadata: jsonb("metadata"), // Additional activity-specific data
  createdAt: timestamp("created_at").defaultNow(),
});

// Messages between buyers and builders with photo uploads
export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  orderId: uuid("order_id").references(() => orders.id, { onDelete: "cascade" }).notNull(),
  senderId: varchar("sender_id", { length: 255 }).references(() => users.id, { onDelete: "cascade" }).notNull(),
  senderType: varchar("sender_type", { length: 20 }).notNull(), // 'buyer' or 'builder'
  messageType: varchar("message_type", { length: 50 }).default('text'), // 'text', 'image', 'milestone', 'system'
  content: text("content").notNull(),
  imageUrl: varchar("image_url", { length: 1000 }),
  metadata: jsonb("metadata"), // For storing additional data like milestone info
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Built Hubs - Automated manufacturing locations
export const builtHubs = pgTable("built_hubs", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  location: varchar("location", { length: 255 }).notNull(),
  zipCode: varchar("zip_code", { length: 20 }).notNull(),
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
  designComplexity: varchar("design_complexity", { length: 50 }), // "simple", "moderate", "complex"
  materialRequirements: jsonb("material_requirements"),
  estimatedDimensions: jsonb("estimated_dimensions"),
  constructionSteps: jsonb("construction_steps"),
  
  // Built Hub Analysis
  hubFeasible: boolean("hub_feasible").default(false),
  hubLimitations: text("hub_limitations").array(),
  hubRedesignSuggestions: text("hub_redesign_suggestions"),
  hubEstimatedCost: decimal("hub_estimated_cost", { precision: 12, scale: 2 }),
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
  
  source: varchar("source", { length: 100 }).notNull(), // "wayfair", "crate_barrel", "west_elm", "local_store"
  productName: varchar("product_name", { length: 255 }).notNull(),
  productUrl: varchar("product_url", { length: 1000 }),
  imageUrl: varchar("image_url", { length: 1000 }),
  price: decimal("price", { precision: 12, scale: 2 }),
  
  // Matching scores
  designMatchScore: integer("design_match_score"), // 1-100
  functionalMatchScore: integer("functional_match_score"), // 1-100
  overallMatchScore: integer("overall_match_score"), // 1-100
  
  // Logistics
  estimatedDeliveryDays: integer("estimated_delivery_days"),
  shippingCost: decimal("shipping_cost", { precision: 12, scale: 2 }),
  returnPolicy: text("return_policy"),
  
  createdAt: timestamp("created_at").defaultNow(),
});

// Social Shares - Track when designs/projects are shared on social media
export const socialShares = pgTable("social_shares", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id", { length: 255 }).references(() => users.id, { onDelete: "cascade" }).notNull(),
  
  // What's being shared
  contentType: varchar("content_type", { length: 100 }).notNull(), // "portfolio_item", "order", "design_plan", "builder_profile"
  contentId: varchar("content_id", { length: 255 }).notNull(), // ID of the portfolio item, order, etc.
  
  // Social platform details
  platform: varchar("platform", { length: 50 }).notNull(), // "instagram", "tiktok", "facebook", "twitter", "pinterest"
  shareUrl: varchar("share_url", { length: 1000 }), // URL where it was shared (if trackable)
  shareText: text("share_text"), // Caption/text used when sharing
  
  // Engagement metrics
  upvotes: integer("upvotes").default(0),
  downvotes: integer("downvotes").default(0),
  totalVotes: integer("total_votes").default(0),
  shareCount: integer("share_count").default(1), // How many times this has been shared
  viewCount: integer("view_count").default(0),
  
  // Content details for sharing
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  imageUrl: varchar("image_url", { length: 1000 }),
  
  // Tracking
  isPublic: boolean("is_public").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Social Votes - Track individual user votes on shared content
export const socialVotes = pgTable("social_votes", {
  id: serial("id").primaryKey(),
  shareId: integer("share_id").references(() => socialShares.id, { onDelete: "cascade" }).notNull(),
  userId: varchar("user_id", { length: 255 }).references(() => users.id, { onDelete: "cascade" }).notNull(),
  voteType: varchar("vote_type", { length: 20 }).notNull(), // "upvote" or "downvote"
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Social Comments - Comments on shared designs
export const socialComments = pgTable("social_comments", {
  id: serial("id").primaryKey(),
  shareId: integer("share_id").references(() => socialShares.id, { onDelete: "cascade" }).notNull(),
  userId: varchar("user_id", { length: 255 }).references(() => users.id, { onDelete: "cascade" }).notNull(),
  parentCommentId: integer("parent_comment_id"), // For replies
  
  content: text("content").notNull(),
  isPublic: boolean("is_public").default(true),
  isModerated: boolean("is_moderated").default(false),
  
  // Engagement on comments
  upvotes: integer("upvotes").default(0),
  downvotes: integer("downvotes").default(0),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (t) => ({
  parentFk: foreignKey({
    columns: [t.parentCommentId],
    foreignColumns: [t.id],
    name: "social_comments_parent_fk"
  }).onDelete("cascade"),
}));

// Trade-off Analysis
export const tradeoffAnalyses = pgTable("tradeoff_analyses", {
  id: serial("id").primaryKey(),
  orderId: uuid("order_id").references(() => orders.id, { onDelete: "cascade" }).notNull(),
  
  // Builder Option
  builderEstimatedCost: decimal("builder_estimated_cost", { precision: 12, scale: 2 }),
  builderEstimatedDays: integer("builder_estimated_days"),
  builderQueuePosition: integer("builder_queue_position"),
  builderLocalSupportScore: integer("builder_local_support_score"), // 1-100
  builderDesignFitScore: integer("builder_design_fit_score"), // 1-100
  
  // Built Hub Option
  hubEstimatedCost: decimal("hub_estimated_cost", { precision: 12, scale: 2 }),
  hubEstimatedDays: integer("hub_estimated_days"),
  hubDesignFitScore: integer("hub_design_fit_score"), // 1-100
  hubAvailable: boolean("hub_available").default(false),
  
  // Best Alternative Option
  alternativeEstimatedCost: decimal("alternative_estimated_cost", { precision: 12, scale: 2 }),
  alternativeEstimatedDays: integer("alternative_estimated_days"),
  alternativeDesignFitScore: integer("alternative_design_fit_score"), // 1-100
  alternativeSource: varchar("alternative_source", { length: 100 }),
  
  // Overall Recommendations
  recommendedOption: varchar("recommended_option", { length: 50 }), // "builder", "hub", "alternative"
  recommendationReason: text("recommendation_reason"),
  
  createdAt: timestamp("created_at").defaultNow(),
});

// Reviews — three-question trust model (no numeric scores or stars)
export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  orderId: uuid("order_id").references(() => orders.id, { onDelete: "cascade" }).notNull(),
  builderId: integer("builder_id").references(() => builders.id, { onDelete: "cascade" }).notNull(),
  buyerId: varchar("buyer_id", { length: 255 }).references(() => users.id, { onDelete: "cascade" }).notNull(),
  quality: boolean("quality").notNull(),       // Was the quality what you expected?
  timing: boolean("timing").notNull(),         // Did it arrive on the expected timeline?
  recommend: varchar("recommend", { length: 10 }).notNull(), // 'yes' | 'depends' | 'no'
  body: text("body"),                          // Optional free-text comment
  createdAt: timestamp("created_at").defaultNow(),
});

// User furniture preferences/ratings
export const furnitureRatings = pgTable("furniture_ratings", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id", { length: 255 }).references(() => users.id, { onDelete: "cascade" }).notNull(),
  furnitureId: varchar("furniture_id", { length: 255 }).notNull(), // Can be portfolio item ID or external furniture ID
  furnitureType: varchar("furniture_type", { length: 100 }).notNull(), // "portfolio" or "sample"
  rating: varchar("rating", { length: 20 }).notNull(), // "like" or "dislike"
  furnitureData: jsonb("furniture_data"), // Store furniture details for reference
  createdAt: timestamp("created_at").defaultNow(),
});

// Marketplace listings for resale furniture
export const marketplaceListings = pgTable("marketplace_listings", {
  id: serial("id").primaryKey(),
  sellerId: varchar("seller_id", { length: 255 }).references(() => users.id).notNull(),
  builderId: integer("builder_id").references(() => builders.id), // Optional - if built by a verified builder
  orderId: uuid("order_id").references(() => orders.id), // Optional - if from a previous order
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description").notNull(),
  category: varchar("category", { length: 100 }).notNull(),
  originalPrice: decimal("original_price", { precision: 12, scale: 2 }),
  askingPrice: decimal("asking_price", { precision: 12, scale: 2 }).notNull(),
  estimatedValue: decimal("estimated_value", { precision: 12, scale: 2 }),
  condition: varchar("condition", { length: 50 }).notNull(), // excellent, good, fair
  dimensions: text("dimensions"),
  materials: text("materials"),
  zipCode: varchar("zip_code", { length: 20 }).notNull(),
  deliveryMethod: varchar("delivery_method", { length: 100 }).notNull(), // pickup, delivery, both
  deliveryCost: decimal("delivery_cost", { precision: 12, scale: 2 }),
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
  buyerId: varchar("buyer_id", { length: 255 }).references(() => users.id).notNull(),
  sellerId: varchar("seller_id", { length: 255 }).references(() => users.id).notNull(),
  offeredPrice: decimal("offered_price", { precision: 12, scale: 2 }),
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
  buyerId: varchar("buyer_id", { length: 255 }).references(() => users.id).notNull(),
  sellerId: varchar("seller_id", { length: 255 }).references(() => users.id).notNull(),
  finalPrice: decimal("final_price", { precision: 12, scale: 2 }).notNull(),
  paymentStatus: varchar("payment_status", { length: 50 }).default("pending").notNull(), // pending, paid, refunded
  stripePaymentIntentId: varchar("stripe_payment_intent_id", { length: 255 }),
  transactionFee: decimal("transaction_fee", { precision: 12, scale: 2 }),
  sellerPayout: decimal("seller_payout", { precision: 12, scale: 2 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Marketplace messages for negotiations
export const marketplaceMessages = pgTable("marketplace_messages", {
  id: serial("id").primaryKey(),
  inquiryId: integer("inquiry_id").references(() => marketplaceInquiries.id, { onDelete: "cascade" }).notNull(),
  senderId: varchar("sender_id", { length: 255 }).references(() => users.id, { onDelete: "cascade" }).notNull(),
  content: text("content").notNull(),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Builder ID Verification
export const builderIdVerification = pgTable("builder_id_verification", {
  id: serial("id").primaryKey(),
  builderId: integer("builder_id").references(() => builders.id, { onDelete: "cascade" }).notNull(),
  documentType: varchar("document_type", { length: 100 }).notNull(), // passport, drivers_license, business_license
  documentImageUrl: varchar("document_image_url", { length: 1000 }).notNull(),
  verificationStatus: varchar("verification_status", { length: 50 }).default("pending").notNull(), // pending, verified, rejected
  adminNotes: text("admin_notes"),
  verifiedBy: integer("verified_by"), // References an admin user ID
  verifiedAt: timestamp("verified_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Builder Equity/Points Table
export const builderPoints = pgTable("builder_points", {
  id: serial("id").primaryKey(),
  builderId: integer("builder_id").references(() => builders.id, { onDelete: "cascade" }).notNull(),
  points: decimal("points", { precision: 12, scale: 2 }).notNull(),
  pointType: varchar("point_type", { length: 100 }).notNull(), // "pieces_built", "revenue_generated", "referral", "tier_bonus", "manual_adjustment"
  description: text("description"),
  status: varchar("status", { length: 50 }).default("pending").notNull(), // pending, approved, rejected
  referenceTable: varchar("reference_table", { length: 100 }), // e.g., "orders", "referrals"
  referenceId: varchar("reference_id", { length: 255 }), // ID in the reference table
  calculationMethod: text("calculation_method"), // Details on how points were calculated
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Builder Points Summary
export const builderPointsSummary = pgTable("builder_points_summary", {
  id: serial("id").primaryKey(),
  builderId: integer("builder_id").references(() => builders.id, { onDelete: "cascade" }).unique().notNull(),
  totalPoints: decimal("total_points", { precision: 12, scale: 2 }).default("0"),
  availablePoints: decimal("available_points", { precision: 12, scale: 2 }).default("0"),
  lifetimePoints: decimal("lifetime_points", { precision: 12, scale: 2 }).default("0"),
  piecesBuilt: integer("pieces_built").default(0),
  revenueGenerated: decimal("revenue_generated", { precision: 15, scale: 2 }).default("0"),
  activeMonths: integer("active_months").default(0),
  currentTier: varchar("current_tier", { length: 50 }).default("Bronze"),
  votingPower: decimal("voting_power", { precision: 12, scale: 2 }).default("0"),
  lastCalculatedAt: timestamp("last_calculated_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Points Configuration/Rewards
export const pointsRewards = pgTable("points_rewards", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  pointsCost: decimal("points_cost", { precision: 12, scale: 2 }).notNull(),
  category: varchar("category", { length: 100 }).notNull(), // "equipment", "marketing", "equity", "cash"
  isActive: boolean("is_active").default(true),
  isSpecialEvent: boolean("is_special_event").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Points Redemptions
export const pointsRedemptions = pgTable("points_redemptions", {
  id: serial("id").primaryKey(),
  builderId: integer("builder_id").references(() => builders.id, { onDelete: "cascade" }).notNull(),
  rewardId: integer("reward_id").references(() => pointsRewards.id).notNull(),
  pointsUsed: decimal("points_used", { precision: 12, scale: 2 }).notNull(),
  status: varchar("status", { length: 50 }).default("pending").notNull(), // pending, completed, rejected
  redemptionCode: varchar("redemption_code", { length: 100 }).unique(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Builder Voting - For community governance
export const builderVotes = pgTable("builder_votes", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  options: jsonb("options").notNull(), // [{id: 1, label: "Option A"}, {id: 2, label: "Option B"}]
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Builder Vote Responses
export const builderVoteResponses = pgTable("builder_vote_responses", {
  id: serial("id").primaryKey(),
  voteId: uuid("vote_id").references(() => builderVotes.id, { onDelete: "cascade" }).notNull(),
  builderId: integer("builder_id").references(() => builders.id, { onDelete: "cascade" }).notNull(),
  selectedOption: integer("selected_option").notNull(),
  votingPowerUsed: decimal("voting_power_used", { precision: 12, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Points System Configuration
export const pointsConfiguration = pgTable("points_configuration", {
  id: serial("id").primaryKey(),
  category: varchar("category", { length: 100 }).notNull(),
  configKey: varchar("config_key", { length: 100 }).unique().notNull(),
  configValue: varchar("config_value", { length: 255 }).notNull(),
  description: text("description"),
  isActive: boolean("is_active").default(true),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Vesting Schedules
export const vestingSchedules = pgTable("vesting_schedules", {
  id: serial("id").primaryKey(),
  scheduleName: varchar("schedule_name", { length: 255 }).notNull(),
  vestingType: varchar("vesting_type", { length: 50 }).notNull(), // "cliff", "linear", "performance"
  cliffPeriodMonths: integer("cliff_period_months").default(0),
  totalVestingMonths: integer("total_vesting_months").notNull(),
  vestingPercentage: decimal("vesting_percentage", { precision: 5, scale: 2 }).notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Builder Vesting Assignments
export const builderVestingAssignments = pgTable("builder_vesting_assignments", {
  id: serial("id").primaryKey(),
  builderId: integer("builder_id").references(() => builders.id, { onDelete: "cascade" }).notNull(),
  vestingScheduleId: integer("vesting_schedule_id").references(() => vestingSchedules.id).notNull(),
  startDate: timestamp("start_date").notNull(),
  totalPointsAllocated: decimal("total_points_allocated", { precision: 12, scale: 2 }).notNull(),
  vestedPoints: decimal("vested_points", { precision: 12, scale: 2 }).default("0"),
  unvestedPoints: decimal("unvested_points", { precision: 12, scale: 2 }).default("0"),
  lastVestingCalculation: timestamp("last_vesting_calculation"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Makerspaces table - US furniture-focused makerspaces
export const makerspaces = pgTable('makerspaces', {
  id: serial('id').primaryKey(),
  facilityName: varchar('facility_name', { length: 255 }).notNull(),
  city: varchar('city', { length: 100 }).notNull(),
  state: varchar('state', { length: 50 }).notNull(),
  address: varchar('address', { length: 500 }).notNull(),
  website: varchar('website', { length: 500 }),
  phone: varchar('phone', { length: 50 }),
  
  // Cost structure
  monthlyCostMin: decimal('monthly_cost_min', { precision: 12, scale: 2 }),
  monthlyCostMax: decimal('monthly_cost_max', { precision: 12, scale: 2 }),
  hourlyRate: decimal('hourly_rate', { precision: 12, scale: 2 }), // For day passes
  dailyRate: decimal('daily_rate', { precision: 12, scale: 2 }),
  
  // Facility details
  hoursOperation: varchar('hours_operation', { length: 255 }), // "24/7", "Varies", etc.
  foundedYear: integer('founded_year'),
  spaceSqFt: integer('space_sq_ft'),
  
  // Woodworking capabilities (essential for furniture builders)
  woodworkingFocus: varchar('woodworking_focus', { length: 50 }).default('medium').notNull(),
  cncAvailable: boolean('cnc_available').default(false),
  access24_7: boolean('access_24_7').default(false),
  storageAvailable: varchar('storage_available', { length: 255 }), // "Personal/Project", "Member Storage", etc.
  safetyTrainingRequired: boolean('safety_training_required').default(true),
  classesOffered: varchar('classes_offered', { length: 500 }), // "Beginner-Advanced", "All Levels", etc.
  specialization: varchar('specialization', { length: 255 }), // "Multi-discipline", "Woodworking Focused", etc.
  
  // Equipment available
  equipment: jsonb('equipment'),
  
  // Geographic and contact
  latitude: decimal('latitude', { precision: 10, scale: 8 }),
  longitude: decimal('longitude', { precision: 11, scale: 8 }),
  
  // Status and verification
  isActive: boolean('is_active').default(true),
  isVerified: boolean('is_verified').default(false),
  lastVerified: timestamp('last_verified'),
  
  // Additional metadata
  notes: text('notes'),
  tags: jsonb('tags'), // ["family_friendly", "budget", "premium", etc.]
  
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

// Builder-Makerspace associations
export const builderMakerspaces = pgTable('builder_makerspaces', {
  id: serial('id').primaryKey(),
  builderId: varchar('builder_id', { length: 255 }).notNull(),
  makerspaceId: integer('makerspace_id').notNull().references(() => makerspaces.id),
  membershipType: varchar('membership_type', { length: 100 }), // "Full", "Basic", "Day Pass", "Premium"
  membershipStatus: varchar('membership_status', { length: 50 }).default('active').notNull(),
  memberSince: timestamp('member_since'),
  membershipExpiry: timestamp('membership_expiry'),
  customHourlyRate: decimal('custom_hourly_rate', { precision: 12, scale: 2 }),
  customDailyRate: decimal('custom_daily_rate', { precision: 12, scale: 2 }),
  customMonthlyRate: decimal('custom_monthly_rate', { precision: 12, scale: 2 }),
  accessLevel: varchar('access_level', { length: 50 }).default('basic').notNull(),
  has24_7Access: boolean('has_24_7_access').default(false),
  hasStorageAccess: boolean('has_storage_access').default(false),
  certifications: jsonb('certifications'), // ["table_saw", "cnc", "welding"]
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

// Project-Makerspace associations
export const projectMakerspaces = pgTable('project_makerspaces', {
  id: serial('id').primaryKey(),
  projectId: varchar('project_id', { length: 255 }).notNull(), // Could be design_plan_id or order_id
  projectType: varchar('project_type', { length: 50 }).notNull(),
  builderId: varchar('builder_id', { length: 255 }).notNull(),
  makerspaceId: integer('makerspace_id').notNull().references(() => makerspaces.id),
  startDate: timestamp('start_date'),
  endDate: timestamp('end_date'),
  estimatedHours: decimal('estimated_hours', { precision: 8, scale: 2 }),
  actualHours: decimal('actual_hours', { precision: 8, scale: 2 }),
  hourlyRate: decimal('hourly_rate', { precision: 12, scale: 2 }).notNull(),
  dailyRate: decimal('daily_rate', { precision: 12, scale: 2 }),
  totalCost: decimal('total_cost', { precision: 12, scale: 2 }),
  spacesUsed: jsonb('spaces_used'),
  equipmentUsed: jsonb('equipment_used'),
  storageUsed: boolean('storage_used').default(false),
  storageCost: decimal('storage_cost', { precision: 12, scale: 2 }),
  storageStartDate: timestamp('storage_start_date'),
  storageEndDate: timestamp('storage_end_date'),
  status: varchar('status', { length: 50 }).default('planned').notNull(),
  notes: text('notes'),
  builderRating: integer('builder_rating'),
  makerspaceRating: integer('makerspace_rating'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

// Buyer-Makerspace associations
export const buyerMakerspaces = pgTable('buyer_makerspaces', {
  id: serial('id').primaryKey(),
  buyerId: varchar('buyer_id', { length: 255 }).notNull(),
  makerspaceId: integer('makerspace_id').notNull().references(() => makerspaces.id),
  associationType: varchar('association_type', { length: 100 }).notNull(),
  visitDate: timestamp('visit_date'),
  projectId: varchar('project_id', { length: 255 }),
  classesAttended: jsonb('classes_attended'),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

// Pieces-Makerspace associations
export const pieceMakerspaces = pgTable('piece_makerspaces', {
  id: serial('id').primaryKey(),
  pieceId: varchar('piece_id', { length: 255 }).notNull(),
  makerspaceId: integer('makerspace_id').notNull().references(() => makerspaces.id),
  builderId: varchar('builder_id', { length: 255 }).notNull(),
  buildStartDate: timestamp('build_start_date'),
  buildEndDate: timestamp('build_end_date'),
  hoursSpent: decimal('hours_spent', { precision: 10, scale: 2 }),
  makerspaceHourlyRate: decimal('makerspace_hourly_rate', { precision: 12, scale: 2 }),
  totalMakerspaceCost: decimal('total_makerspace_cost', { precision: 12, scale: 2 }),
  storageCost: decimal('storage_cost', { precision: 12, scale: 2 }),
  materialStorageCost: decimal('material_storage_cost', { precision: 12, scale: 2 }),
  buildPhotos: jsonb('build_photos'),
  equipmentUsed: jsonb('equipment_used'),
  techniquesUsed: jsonb('techniques_used'),
  pieceQualityRating: integer('piece_quality_rating'),
  makerspaceExperience: text('makerspace_experience'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

// Design Plans table
export const designPlans = pgTable('design_plans', {
  id: serial('id').primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description'),
  designImageUrl: varchar('design_image_url', { length: 1000 }),
  builderId: varchar('builder_id', { length: 255 }).notNull(),
  buyerId: varchar('buyer_id', { length: 255 }),
  orderId: integer('order_id'),
  status: varchar('status', { length: 50 }).default('draft').notNull(),
  totalEstimatedHours: decimal('total_estimated_hours', { precision: 10, scale: 2 }),
  totalActualHours: decimal('total_actual_hours', { precision: 10, scale: 2 }).default('0'),
  estimatedCompletionDate: timestamp('estimated_completion_date'),
  actualCompletionDate: timestamp('actual_completion_date'),
  aiGenerated: boolean('ai_generated').default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

// Design Plan Steps table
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

// Step Photos table
export const stepPhotos = pgTable('step_photos', {
  id: serial('id').primaryKey(),
  stepId: integer('step_id').references(() => designPlanSteps.id, { onDelete: 'cascade' }).notNull(),
  photoUrl: varchar('photo_url', { length: 1000 }).notNull(),
  caption: text('caption'),
  uploadedBy: varchar('uploaded_by', { length: 255 }).notNull(), // userId
  uploadedAt: timestamp('uploaded_at').defaultNow().notNull()
});

// Time Tracking table
export const timeTracking = pgTable('time_tracking', {
  id: serial('id').primaryKey(),
  stepId: integer('step_id').references(() => designPlanSteps.id, { onDelete: 'cascade' }).notNull(),
  builderId: varchar('builder_id', { length: 255 }).notNull(),
  startTime: timestamp('start_time').notNull(),
  endTime: timestamp('end_time'),
  duration: decimal('duration', { precision: 10, scale: 2 }), // hours
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow().notNull()
});

// Admin System
export const adminAccounts = pgTable("admin_accounts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  username: varchar("username", { length: 100 }).unique().notNull(),
  role: varchar("role", { length: 50 }).default("admin").notNull(),
  lastLogin: timestamp("last_login"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const adminSessions = pgTable("admin_sessions", {
  sid: varchar("sid", { length: 255 }).primaryKey(),
  sess: jsonb("sess").notNull(),
  expire: timestamp("expire").notNull(),
});

export const adminActivityLog = pgTable("admin_activity_log", {
  id: serial("id").primaryKey(),
  adminId: integer("admin_id").references(() => adminAccounts.id, { onDelete: "cascade" }),
  action: varchar("action", { length: 255 }).notNull(),
  entityType: varchar("entity_type", { length: 100 }),
  entityId: varchar("entity_id", { length: 255 }),
  details: jsonb("details"),
  ipAddress: varchar("ip_address", { length: 50 }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertAdminAccountSchema = createInsertSchema(adminAccounts);
export type AdminAccount = typeof adminAccounts.$inferSelect;
export type InsertAdminAccount = z.infer<typeof insertAdminAccountSchema>;

export const insertAdminActivityLogSchema = createInsertSchema(adminActivityLog);
export type AdminActivityLog = typeof adminActivityLog.$inferSelect;
export type InsertAdminActivityLog = z.infer<typeof insertAdminActivityLogSchema>;

// Analytics System
export const siteUsageLog = pgTable("site_usage_log", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: "set null" }),
  action: varchar("action", { length: 255 }).notNull(),
  path: varchar("path", { length: 500 }),
  metadata: jsonb("metadata"),
  ipAddress: varchar("ip_address", { length: 50 }),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertSiteUsageLogSchema = createInsertSchema(siteUsageLog);
export type SiteUsageLog = typeof siteUsageLog.$inferSelect;
export type InsertSiteUsageLog = z.infer<typeof insertSiteUsageLogSchema>;

export const usageAnalytics = pgTable("usage_analytics", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  eventType: varchar("event_type", { length: 100 }).notNull(),
  pagePath: varchar("page_path", { length: 255 }),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUsageAnalyticsSchema = createInsertSchema(usageAnalytics);
export type UsageAnalytics = typeof usageAnalytics.$inferSelect;
export type InsertUsageAnalytics = z.infer<typeof insertUsageAnalyticsSchema>;

// Feature Flags
export const featureFlags = pgTable("feature_flags", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  key: varchar("key", { length: 100 }).unique().notNull(),
  enabled: boolean("enabled").default(false),
  description: text("description"),
  updatedBy: integer("updated_by"),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Makerspace Verification
export const makerspaceVerifications = pgTable("makerspace_verifications", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id", { length: 255 }).notNull(),
  facilityName: varchar("facility_name", { length: 255 }).notNull(),
  address: varchar("address", { length: 500 }).notNull(),
  city: varchar("city", { length: 100 }).notNull(),
  state: varchar("state", { length: 50 }).notNull(),
  zipCode: varchar("zip_code", { length: 20 }).notNull(),
  website: varchar("website", { length: 500 }),
  status: varchar("status", { length: 50 }).default("pending").notNull(),
  adminNotes: text("admin_notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Admin Tasks
export const adminTasks = pgTable("admin_tasks", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  status: varchar("status", { length: 50 }).default("pending").notNull(),
  priority: varchar("priority", { length: 20 }).default("medium").notNull(),
  taskType: varchar("task_type", { length: 100 }).notNull(),
  referenceId: varchar("reference_id", { length: 255 }),
  assignedTo: integer("assigned_to"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Verification Applications
export const verificationApplications = pgTable("verification_applications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  businessName: varchar("business_name", { length: 255 }).notNull(),
  bio: text("bio").notNull(),
  specialties: text("specialties").array().notNull(),
  location: varchar("location", { length: 255 }).notNull(),
  zipCode: varchar("zip_code", { length: 20 }).notNull(),
  businessPhone: varchar("business_phone", { length: 50 }).notNull(),
  businessAddress: varchar("business_address", { length: 500 }).notNull(),
  websiteUrl: varchar("website_url", { length: 500 }),
  instagramUrl: varchar("instagram_url", { length: 500 }),
  tiktokUrl: varchar("tiktok_url", { length: 500 }),
  foundedYear: integer("founded_year").notNull(),
  hourlyRate: decimal("hourly_rate", { precision: 12, scale: 2 }).notNull(),
  maturity: varchar("maturity", { length: 50 }).notNull(),
  status: varchar("status", { length: 50 }).default("pending").notNull(),
  adminReviewerId: integer("admin_reviewer_id"),
  adminNotes: text("admin_notes"),
  rejectionReason: text("rejection_reason"),
  reviewedAt: timestamp("reviewed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Application Portfolio
export const applicationPortfolio = pgTable("application_portfolio", {
  id: serial("id").primaryKey(),
  applicationId: integer("application_id").references(() => verificationApplications.id, { onDelete: "cascade" }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  imageUrl: varchar("image_url", { length: 1000 }).notNull(),
  category: varchar("category", { length: 100 }),
  materials: text("materials").array(),
  completionDate: timestamp("completion_date"),
  clientLocation: varchar("client_location", { length: 255 }),
  approximatePrice: decimal("approximate_price", { precision: 12, scale: 2 }),
  timeToComplete: varchar("time_to_complete", { length: 100 }),
  specialTechniques: text("special_techniques").array(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Application Referrals
export const applicationReferrals = pgTable("application_referrals", {
  id: serial("id").primaryKey(),
  applicationId: integer("application_id").references(() => verificationApplications.id, { onDelete: "cascade" }).notNull(),
  clientName: varchar("client_name", { length: 255 }).notNull(),
  clientEmail: varchar("client_email", { length: 255 }).notNull(),
  clientPhone: varchar("client_phone", { length: 50 }),
  projectDescription: text("project_description").notNull(),
  projectDate: timestamp("project_date"),
  verified: boolean("verified").default(false),
  verificationNotes: text("verification_notes"),
  verifiedAt: timestamp("verified_at"),
  contactAttempted: boolean("contact_attempted").default(false),
  contactedAt: timestamp("contacted_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  builders: many(builders),
  orders: many(orders),
  collaborativeProjects: many(collaborativeProjects),
  projectCollaborators: many(projectCollaborators),
  socialShares: many(socialShares),
  socialComments: many(socialComments),
}));

export const buildersRelations = relations(builders, ({ one, many }) => ({
  user: one(users, { fields: [builders.userId], references: [users.id] }),
  portfolioItems: many(portfolioItems),
  orders: many(orders),
  pointsSummary: one(builderPointsSummary, { fields: [builders.id], references: [builderPointsSummary.builderId] }),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  buyer: one(users, { fields: [orders.buyerId], references: [users.id] }),
  builder: one(builders, { fields: [orders.builderId], references: [builders.id] }),
  updates: many(orderUpdates),
  messages: many(messages),
}));

export const designPlanRelations = relations(designPlans, ({ many }) => ({
  steps: many(designPlanSteps),
}));

export const designPlanStepRelations = relations(designPlanSteps, ({ one, many }) => ({
  plan: one(designPlans, { fields: [designPlanSteps.planId], references: [designPlans.id] }),
  photos: many(stepPhotos),
  timeEntries: many(timeTracking)
}));

export const stepPhotoRelations = relations(stepPhotos, ({ one }) => ({
  step: one(designPlanSteps, { fields: [stepPhotos.stepId], references: [designPlanSteps.id] })
}));

export const timeTrackingRelations = relations(timeTracking, ({ one }) => ({
  step: one(designPlanSteps, { fields: [timeTracking.stepId], references: [designPlanSteps.id] })
}));

export const makerspaceRelations = relations(makerspaces, ({ many }) => ({
  builderMemberships: many(builderMakerspaces),
  projectUsages: many(projectMakerspaces),
  buyerAssociations: many(buyerMakerspaces),
  piecesBuilt: many(pieceMakerspaces)
}));

// Zod schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true, updatedAt: true });
export const selectUserSchema = createSelectSchema(users);

export const insertBuilderSchema = createInsertSchema(builders).omit({ id: true, createdAt: true, updatedAt: true });
export const selectBuilderSchema = createSelectSchema(builders);

export const insertOrderSchema = createInsertSchema(orders).omit({ id: true, createdAt: true, updatedAt: true });
export const selectOrderSchema = createSelectSchema(orders);

export const insertQuoteSchema = createInsertSchema(quotes).omit({ id: true, createdAt: true, updatedAt: true });
export const selectQuoteSchema = createSelectSchema(quotes);

export const insertMilestoneSchema = createInsertSchema(milestones).omit({ id: true, createdAt: true });
export const selectMilestoneSchema = createSelectSchema(milestones);

export const insertBuyerNotificationSchema = createInsertSchema(buyerNotifications).omit({ id: true, createdAt: true });

export const insertDesignPlanSchema = createInsertSchema(designPlans).omit({ 
  id: true, createdAt: true, updatedAt: true, totalActualHours: true, actualCompletionDate: true 
});
export const selectDesignPlanSchema = createSelectSchema(designPlans);

export const insertMakerspaceSchema = createInsertSchema(makerspaces).omit({ id: true, createdAt: true, updatedAt: true });
export const selectMakerspaceSchema = createSelectSchema(makerspaces);

// Export types
export type User = typeof users.$inferSelect;
export type Builder = typeof builders.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type Message = typeof messages.$inferSelect;
export type PortfolioItem = typeof portfolioItems.$inferSelect;
export type OrderUpdate = typeof orderUpdates.$inferSelect;
export type CollaborativeProject = typeof collaborativeProjects.$inferSelect;
export type ProjectCollaborator = typeof projectCollaborators.$inferSelect;
export type DesignPlan = typeof designPlans.$inferSelect;
export type DesignPlanStep = typeof designPlanSteps.$inferSelect;
export type StepPhoto = typeof stepPhotos.$inferSelect;
export type TimeTracking = typeof timeTracking.$inferSelect;
export type Makerspace = typeof makerspaces.$inferSelect;
export type BuilderMakerspace = typeof builderMakerspaces.$inferSelect;
export type ProjectMakerspace = typeof projectMakerspaces.$inferSelect;
export type BuyerMakerspace = typeof buyerMakerspaces.$inferSelect;
export type PieceMakerspace = typeof pieceMakerspaces.$inferSelect;
export type FeatureFlag = typeof featureFlags.$inferSelect;
export type MakerspaceVerification = typeof makerspaceVerifications.$inferSelect;
export type AdminTask = typeof adminTasks.$inferSelect;
export type BuilderApplication = typeof verificationApplications.$inferSelect;
export type ApplicationPortfolio = typeof applicationPortfolio.$inferSelect;
export type ApplicationReferral = typeof applicationReferrals.$inferSelect;
export type PointsRewards = typeof pointsRewards.$inferSelect;
export type PointsRedemptions = typeof pointsRedemptions.$inferSelect;
export type BuilderVotes = typeof builderVotes.$inferSelect;
export type BuilderVoteResponses = typeof builderVoteResponses.$inferSelect;
export type PointsConfiguration = typeof pointsConfiguration.$inferSelect;
export type VestingSchedule = typeof vestingSchedules.$inferSelect;
export type BuilderVestingAssignment = typeof builderVestingAssignments.$inferSelect;
export type Quote = typeof quotes.$inferSelect;
export type InsertQuote = z.infer<typeof insertQuoteSchema>;
export type Milestone = typeof milestones.$inferSelect;
export type InsertMilestone = z.infer<typeof insertMilestoneSchema>;
export type BuyerNotification = typeof buyerNotifications.$inferSelect;
export type InsertBuyerNotification = z.infer<typeof insertBuyerNotificationSchema>;
export type MarketplaceListing = typeof marketplaceListings.$inferSelect;
export type MarketplaceInquiry = typeof marketplaceInquiries.$inferSelect;
export type MarketplaceTransaction = typeof marketplaceTransactions.$inferSelect;
export type MarketplaceMessage = typeof marketplaceMessages.$inferSelect;
export type Review = typeof reviews.$inferSelect;

export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertBuilder = z.infer<typeof insertBuilderSchema>;
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type InsertDesignPlan = z.infer<typeof insertDesignPlanSchema>;
export type InsertMakerspace = z.infer<typeof insertMakerspaceSchema>;

export const insertMessageSchema = createInsertSchema(messages);
export type InsertMessage = z.infer<typeof insertMessageSchema>;

export const insertPortfolioItemSchema = createInsertSchema(portfolioItems);
export const selectPortfolioItemSchema = createSelectSchema(portfolioItems);

export const insertOrderUpdateSchema = createInsertSchema(orderUpdates);
export type InsertOrderUpdate = z.infer<typeof insertOrderUpdateSchema>;

export const insertMarketplaceListingSchema = createInsertSchema(marketplaceListings);
export type InsertMarketplaceListing = z.infer<typeof insertMarketplaceListingSchema>;

export const insertMarketplaceInquirySchema = createInsertSchema(marketplaceInquiries);
export type InsertMarketplaceInquiry = z.infer<typeof insertMarketplaceInquirySchema>;

export const insertMarketplaceTransactionSchema = createInsertSchema(marketplaceTransactions);
export type InsertMarketplaceTransaction = z.infer<typeof insertMarketplaceTransactionSchema>;

export const insertAdminTaskSchema = createInsertSchema(adminTasks);
export type InsertAdminTask = z.infer<typeof insertAdminTaskSchema>;

export const insertMakerspaceVerificationSchema = createInsertSchema(makerspaceVerifications);
export type InsertMakerspaceVerification = z.infer<typeof insertMakerspaceVerificationSchema>;

export const insertBuilderApplicationSchema = createInsertSchema(verificationApplications);
export type InsertBuilderApplication = z.infer<typeof insertBuilderApplicationSchema>;

export const insertApplicationPortfolioSchema = createInsertSchema(applicationPortfolio);
export type InsertApplicationPortfolio = z.infer<typeof insertApplicationPortfolioSchema>;

export const insertApplicationReferralSchema = createInsertSchema(applicationReferrals);
export type InsertApplicationReferral = z.infer<typeof insertApplicationReferralSchema>;

export const insertVestingScheduleSchema = createInsertSchema(vestingSchedules);
export type InsertVestingSchedule = z.infer<typeof insertVestingScheduleSchema>;

export const insertBuilderVestingAssignmentSchema = createInsertSchema(builderVestingAssignments);
export type InsertBuilderVestingAssignment = z.infer<typeof insertBuilderVestingAssignmentSchema>;

export const insertPointsRedemptionsSchema = createInsertSchema(pointsRedemptions);
export type InsertPointsRedemptions = z.infer<typeof insertPointsRedemptionsSchema>;

export const insertBuilderVoteResponsesSchema = createInsertSchema(builderVoteResponses);
export type InsertBuilderVoteResponses = z.infer<typeof insertBuilderVoteResponsesSchema>;

// Builder Notifications
export const builderNotifications = pgTable("builder_notifications", {
  id: serial("id").primaryKey(),
  builderId: integer("builder_id").references(() => builders.id, { onDelete: "cascade" }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  message: text("message").notNull(),
  type: varchar("type", { length: 50 }).notNull(), // 'order', 'payment', 'system', 'message'
  isRead: boolean("is_read").default(false),
  link: varchar("link", { length: 500 }),
  createdAt: timestamp("created_at").defaultNow(),
});

// Supplier System
export const suppliers = pgTable("suppliers", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  location: varchar("location", { length: 255 }).notNull(),
  website: varchar("website", { length: 500 }),
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const materialCategories = pgTable("material_categories", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  description: text("description"),
});

export const materials = pgTable("materials", {
  id: serial("id").primaryKey(),
  categoryId: integer("category_id").references(() => materialCategories.id).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
});

export const supplierInventory = pgTable("supplier_inventory", {
  id: serial("id").primaryKey(),
  supplierId: integer("supplier_id").references(() => suppliers.id, { onDelete: "cascade" }).notNull(),
  materialId: integer("material_id").references(() => materials.id).notNull(),
  price: decimal("price", { precision: 12, scale: 2 }).notNull(),
  unit: varchar("unit", { length: 50 }).notNull(), // board-foot, sq-ft, sheet, linear-ft
  inStock: boolean("in_stock").default(true),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const builderMaterials = pgTable("builder_materials", {
  id: serial("id").primaryKey(),
  builderId: integer("builder_id").references(() => builders.id, { onDelete: "cascade" }).notNull(),
  materialId: integer("material_id").references(() => materials.id).notNull(),
  currentStock: decimal("current_stock", { precision: 12, scale: 2 }),
  unit: varchar("unit", { length: 50 }),
});

export const orderMaterials = pgTable("order_materials", {
  id: serial("id").primaryKey(),
  orderId: uuid("order_id").references(() => orders.id, { onDelete: "cascade" }).notNull(),
  materialId: integer("material_id").references(() => materials.id).notNull(),
  quantity: decimal("quantity", { precision: 12, scale: 2 }).notNull(),
  estimatedCost: decimal("estimated_cost", { precision: 12, scale: 2 }),
});

export const materialOrders = pgTable("material_orders", {
  id: serial("id").primaryKey(),
  orderId: uuid("order_id").references(() => orders.id),
  builderId: integer("builder_id").references(() => builders.id).notNull(),
  supplierId: integer("supplier_id").references(() => suppliers.id).notNull(),
  status: varchar("status", { length: 50 }).default("pending").notNull(), // pending, ordered, delivered, cancelled
  totalCost: decimal("total_cost", { precision: 12, scale: 2 }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const materialOrderItems = pgTable("material_order_items", {
  id: serial("id").primaryKey(),
  materialOrderId: integer("material_order_id").references(() => materialOrders.id, { onDelete: "cascade" }).notNull(),
  inventoryId: integer("inventory_id").references(() => supplierInventory.id).notNull(),
  quantity: decimal("quantity", { precision: 12, scale: 2 }).notNull(),
  priceAtOrder: decimal("price_at_order", { precision: 12, scale: 2 }).notNull(),
});

export const insertMaterialOrderItemSchema = createInsertSchema(materialOrderItems);
export type MaterialOrderItem = typeof materialOrderItems.$inferSelect;
export type InsertMaterialOrderItem = z.infer<typeof insertMaterialOrderItemSchema>;

export const insertSupplierSchema = createInsertSchema(suppliers);
export type Supplier = typeof suppliers.$inferSelect;
export type InsertSupplier = z.infer<typeof insertSupplierSchema>;

export const insertMaterialCategorySchema = createInsertSchema(materialCategories);
export type MaterialCategory = typeof materialCategories.$inferSelect;
export type InsertMaterialCategory = z.infer<typeof insertMaterialCategorySchema>;

export const insertMaterialSchema = createInsertSchema(materials);
export type Material = typeof materials.$inferSelect;
export type InsertMaterial = z.infer<typeof insertMaterialSchema>;

export const insertSupplierInventorySchema = createInsertSchema(supplierInventory);
export type SupplierInventory = typeof supplierInventory.$inferSelect;
export type InsertSupplierInventory = z.infer<typeof insertSupplierInventorySchema>;

export const insertBuilderMaterialSchema = createInsertSchema(builderMaterials);
export type BuilderMaterial = typeof builderMaterials.$inferSelect;
export type InsertBuilderMaterial = z.infer<typeof insertBuilderMaterialSchema>;

export const insertOrderMaterialSchema = createInsertSchema(orderMaterials);
export type OrderMaterial = typeof orderMaterials.$inferSelect;
export type InsertOrderMaterial = z.infer<typeof insertOrderMaterialSchema>;

export const insertMaterialOrderSchema = createInsertSchema(materialOrders);
export type MaterialOrder = typeof materialOrders.$inferSelect;
export type InsertMaterialOrder = z.infer<typeof insertMaterialOrderSchema>;

export const insertReviewSchema = createInsertSchema(reviews).omit({ id: true, createdAt: true });
export type InsertReview = z.infer<typeof insertReviewSchema>;

// Builder journal — personal build notes not tied to any order
export const builderJournal = pgTable("builder_journal", {
  id: serial("id").primaryKey(),
  builderId: integer("builder_id").references(() => builders.id, { onDelete: "cascade" }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  category: varchar("category", { length: 100 }),   // technique | material | lesson | inspiration
  stage: varchar("stage", { length: 50 }),           // rough_lumber | milling | joinery | shaping | finish | assembly
  note: text("note"),
  createdAt: timestamp("created_at").defaultNow(),
});
export const insertBuilderJournalSchema = createInsertSchema(builderJournal).omit({ id: true, createdAt: true });
export type BuilderJournal = typeof builderJournal.$inferSelect;
export type InsertBuilderJournal = z.infer<typeof insertBuilderJournalSchema>;

export const insertBuilderNotificationSchema = createInsertSchema(builderNotifications);
export type BuilderNotification = typeof builderNotifications.$inferSelect;
export type InsertBuilderNotification = z.infer<typeof insertBuilderNotificationSchema>;

// Instagram Feed Posts — admin-approved posts pulled from builder IG accounts
export const instagramFeedPosts = pgTable("instagram_feed_posts", {
  id: serial("id").primaryKey(),
  builderId: integer("builder_id").references(() => builders.id, { onDelete: "cascade" }).notNull(),
  instagramPostId: varchar("instagram_post_id", { length: 100 }).unique().notNull(),
  imageUrl: text("image_url").notNull(),
  thumbnailUrl: text("thumbnail_url"),
  caption: text("caption"),
  permalink: varchar("permalink", { length: 500 }),
  postType: varchar("post_type", { length: 30 }).notNull().default("IMAGE"),
  postDate: timestamp("post_date"),
  fetchedAt: timestamp("fetched_at").defaultNow().notNull(),
  status: varchar("status", { length: 20 }).notNull().default("pending"), // pending | approved | rejected
  reviewedBy: varchar("reviewed_by", { length: 200 }),
  reviewedAt: timestamp("reviewed_at"),
  reviewNotes: text("review_notes"),
});
export const insertInstagramFeedPostSchema = createInsertSchema(instagramFeedPosts).omit({ id: true, fetchedAt: true });
export type InstagramFeedPost = typeof instagramFeedPosts.$inferSelect;
export type InsertInstagramFeedPost = z.infer<typeof insertInstagramFeedPostSchema>;

// ─── Pieces ───────────────────────────────────────────────────────────────────
// A Piece is a first-class furniture entity. It may be born from a platform
// Order, imported from a builder's pre-platform history, or created standalone.
// Pieces form the Catalog and can be listed for resale in the Marketplace.
export const pieces = pgTable("pieces", {
  id: serial("id").primaryKey(),

  // Core identity
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  category: varchar("category", { length: 100 }),        // tables | seating | storage | beds | outdoor | kitchen | office | other
  materials: text("materials").array(),
  dimensions: text("dimensions"),                         // e.g. "72\" W × 36\" D × 30\" H"
  finish: varchar("finish", { length: 100 }),
  primaryImageUrl: text("primary_image_url"),
  imageUrls: text("image_urls").array(),

  // Provenance — where did this piece come from?
  source: varchar("source", { length: 50 }).notNull().default("standalone"),
  // platform_order — created as part of a platform Order
  // pre_platform    — built before the platform (imported from portfolio/history)
  // standalone      — added to catalog directly (no order)

  // Optional links
  orderId: uuid("order_id").references(() => orders.id),            // set when born from an Order
  builderId: integer("builder_id").references(() => builders.id),   // who built it
  portfolioItemId: integer("portfolio_item_id").references(() => portfolioItems.id), // migrated portfolio item

  // Ownership
  ownerId: varchar("owner_id", { length: 255 }).references(() => users.id),         // current owner (buyer or builder)
  originalPosterId: varchar("original_poster_id", { length: 255 }).references(() => users.id), // who added to catalog

  // Catalog visibility
  inCatalog: boolean("in_catalog").default(false),
  catalogApproved: boolean("catalog_approved").default(false),

  // Resale / marketplace
  forSale: boolean("for_sale").default(false),
  askingPrice: decimal("asking_price", { precision: 12, scale: 2 }),
  condition: varchar("condition", { length: 50 }),                  // new | excellent | good | fair
  marketplaceListingId: integer("marketplace_listing_id"),           // linked listing when actively for sale

  // Location & build metadata
  yearBuilt: integer("year_built"),
  zipCode: varchar("zip_code", { length: 20 }),
  location: varchar("location", { length: 255 }),
  buildNotes: text("build_notes"),

  // Lifecycle
  status: varchar("status", { length: 50 }).default("active").notNull(), // active | sold | archived
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertPieceSchema = createInsertSchema(pieces).omit({ id: true, createdAt: true, updatedAt: true });
export type Piece = typeof pieces.$inferSelect;
export type InsertPiece = z.infer<typeof insertPieceSchema>;
