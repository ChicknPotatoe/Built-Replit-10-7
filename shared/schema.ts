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

// User storage table - mandatory for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().notNull(),
  email: varchar("email").unique(),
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
  instagramUrl: varchar("instagram_url"),
  foundedYear: integer("founded_year"),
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
export type InsertReview = z.infer<typeof insertReviewSchema>;
