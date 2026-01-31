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
  role: varchar("role", { length: 50 }).notNull().default("admin"), // super_admin, admin, moderator
  lastLoginAt: timestamp("last_login_at"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const adminSessions = pgTable("admin_sessions", {
  id: varchar("id", { length: 255 }).primaryKey(), // Session ID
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
// ZOD SCHEMAS & TYPES
// ==========================================

export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true, updatedAt: true });
export const insertBuilderSchema = createInsertSchema(builders).omit({ id: true, createdAt: true, updatedAt: true });
export const insertOrderSchema = createInsertSchema(orders).omit({ id: true, createdAt: true, updatedAt: true });

export type User = typeof users.$inferSelect;
export type Builder = typeof builders.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type AdminAccount = typeof adminAccounts.$inferSelect;
