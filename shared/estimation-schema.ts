import { z } from 'zod';
import { pgTable, text, integer, timestamp, boolean, decimal, serial, jsonb } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { createInsertSchema, createSelectSchema } from 'drizzle-zod';

// Historical Build Data table - tracks completed projects for estimation
export const historicalBuilds = pgTable('historical_builds', {
  id: serial('id').primaryKey(),
  builderId: text('builder_id').notNull(),
  projectType: text('project_type').notNull(), // 'dining_table', 'coffee_table', 'bookshelf', etc.
  complexity: text('complexity', { enum: ['simple', 'moderate', 'complex'] }).notNull(),
  materials: jsonb('materials').$type<string[]>(), // ['oak', 'metal', 'glass']
  dimensions: jsonb('dimensions').$type<{ width: number; height: number; depth: number }>(),
  customFeatures: jsonb('custom_features').$type<string[]>(), // ['carved_details', 'inlays', 'joints']
  totalHours: decimal('total_hours', { precision: 8, scale: 2 }).notNull(),
  totalCost: decimal('total_cost', { precision: 10, scale: 2 }),
  completedAt: timestamp('completed_at').notNull(),
  qualityRating: integer('quality_rating'), // 1-5 stars from buyer
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

// Project Estimates table - stores estimates generated for buyers
export const projectEstimates = pgTable('project_estimates', {
  id: serial('id').primaryKey(),
  builderId: text('builder_id').notNull(),
  buyerId: text('buyer_id'),
  projectTitle: text('project_title').notNull(),
  projectDescription: text('project_description'),
  projectType: text('project_type').notNull(),
  complexity: text('complexity', { enum: ['simple', 'moderate', 'complex'] }).notNull(),
  materials: jsonb('materials').$type<string[]>(),
  dimensions: jsonb('dimensions').$type<{ width: number; height: number; depth: number }>(),
  customFeatures: jsonb('custom_features').$type<string[]>(),
  
  // AI-generated estimates based on historical data
  aiEstimatedHours: decimal('ai_estimated_hours', { precision: 8, scale: 2 }).notNull(),
  aiEstimatedCost: decimal('ai_estimated_cost', { precision: 10, scale: 2 }).notNull(),
  aiConfidence: decimal('ai_confidence', { precision: 3, scale: 2 }), // 0.0-1.0
  
  // Builder-adjusted estimates
  builderEstimatedHours: decimal('builder_estimated_hours', { precision: 8, scale: 2 }),
  builderEstimatedCost: decimal('builder_estimated_cost', { precision: 10, scale: 2 }),
  builderHourlyRate: decimal('builder_hourly_rate', { precision: 6, scale: 2 }),
  builderNotes: text('builder_notes'),
  
  // Estimate status and timeline
  status: text('status', { 
    enum: ['draft', 'sent_to_buyer', 'accepted', 'rejected', 'modified', 'expired'] 
  }).default('draft').notNull(),
  validUntil: timestamp('valid_until'),
  sentAt: timestamp('sent_at'),
  respondedAt: timestamp('responded_at'),
  
  // Reference data for matching
  historicalMatches: jsonb('historical_matches').$type<Array<{
    buildId: number;
    similarity: number;
    hoursUsed: number;
  }>>(),
  
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

// Builder Rate Cards table - stores hourly rates and pricing info
export const builderRateCards = pgTable('builder_rate_cards', {
  id: serial('id').primaryKey(),
  builderId: text('builder_id').notNull(),
  
  // Base rates
  baseHourlyRate: decimal('base_hourly_rate', { precision: 6, scale: 2 }).notNull(),
  skillPremiumRate: decimal('skill_premium_rate', { precision: 6, scale: 2 }), // for complex work
  
  // Project type multipliers
  projectTypeRates: jsonb('project_type_rates').$type<Record<string, number>>(), // { 'dining_table': 1.2, 'chair': 0.8 }
  
  // Material handling rates
  materialRates: jsonb('material_rates').$type<Record<string, number>>(), // { 'hardwood': 1.0, 'metal': 1.3, 'glass': 1.5 }
  
  // Complexity multipliers
  complexityMultipliers: jsonb('complexity_multipliers').$type<{
    simple: number;
    moderate: number;
    complex: number;
  }>(),
  
  // Additional costs
  designFee: decimal('design_fee', { precision: 8, scale: 2 }),
  consultationFee: decimal('consultation_fee', { precision: 6, scale: 2 }),
  rushOrderMultiplier: decimal('rush_order_multiplier', { precision: 3, scale: 2 }),
  
  // Business settings
  minimumProject: decimal('minimum_project', { precision: 8, scale: 2 }),
  maxProjectsPerMonth: integer('max_projects_per_month'),
  bookingDepositPercent: decimal('booking_deposit_percent', { precision: 3, scale: 2 }),
  
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

// Relations
export const historicalBuildRelations = relations(historicalBuilds, ({ one }) => ({
  // builder: one(users, { fields: [historicalBuilds.builderId], references: [users.id] })
}));

export const projectEstimateRelations = relations(projectEstimates, ({ one }) => ({
  // builder: one(users, { fields: [projectEstimates.builderId], references: [users.id] }),
  // buyer: one(users, { fields: [projectEstimates.buyerId], references: [users.id] })
}));

export const builderRateCardRelations = relations(builderRateCards, ({ one }) => ({
  // builder: one(users, { fields: [builderRateCards.builderId], references: [users.id] })
}));

// Zod schemas
export const insertHistoricalBuildSchema = createInsertSchema(historicalBuilds).omit({ 
  id: true, 
  createdAt: true 
});

export const selectHistoricalBuildSchema = createSelectSchema(historicalBuilds);

export const insertProjectEstimateSchema = createInsertSchema(projectEstimates).omit({ 
  id: true, 
  createdAt: true,
  updatedAt: true,
  sentAt: true,
  respondedAt: true
});

export const selectProjectEstimateSchema = createSelectSchema(projectEstimates);

export const insertBuilderRateCardSchema = createInsertSchema(builderRateCards).omit({ 
  id: true, 
  createdAt: true,
  updatedAt: true
});

export const selectBuilderRateCardSchema = createSelectSchema(builderRateCards);

// API input schemas
export const generateEstimateInputSchema = z.object({
  projectTitle: z.string().min(1),
  projectDescription: z.string().optional(),
  projectType: z.string().min(1),
  complexity: z.enum(['simple', 'moderate', 'complex']),
  materials: z.array(z.string()).optional(),
  dimensions: z.object({
    width: z.number().positive().optional(),
    height: z.number().positive().optional(),
    depth: z.number().positive().optional()
  }).optional(),
  customFeatures: z.array(z.string()).optional(),
  rushOrder: z.boolean().default(false),
  buyerId: z.string().optional()
});

export const adjustEstimateInputSchema = z.object({
  builderEstimatedHours: z.number().positive(),
  builderEstimatedCost: z.number().positive(),
  builderNotes: z.string().optional(),
  validUntil: z.string().datetime().optional()
});

export const rateCardUpdateSchema = z.object({
  baseHourlyRate: z.number().positive(),
  skillPremiumRate: z.number().positive().optional(),
  projectTypeRates: z.record(z.string(), z.number().positive()).optional(),
  materialRates: z.record(z.string(), z.number().positive()).optional(),
  complexityMultipliers: z.object({
    simple: z.number().positive(),
    moderate: z.number().positive(),
    complex: z.number().positive()
  }).optional(),
  designFee: z.number().min(0).optional(),
  consultationFee: z.number().min(0).optional(),
  rushOrderMultiplier: z.number().positive().optional(),
  minimumProject: z.number().min(0).optional(),
  maxProjectsPerMonth: z.number().int().positive().optional(),
  bookingDepositPercent: z.number().min(0).max(100).optional()
});

// Types
export type HistoricalBuild = typeof historicalBuilds.$inferSelect;
export type InsertHistoricalBuild = z.infer<typeof insertHistoricalBuildSchema>;
export type ProjectEstimate = typeof projectEstimates.$inferSelect;
export type InsertProjectEstimate = z.infer<typeof insertProjectEstimateSchema>;
export type BuilderRateCard = typeof builderRateCards.$inferSelect;
export type InsertBuilderRateCard = z.infer<typeof insertBuilderRateCardSchema>;

export type GenerateEstimateInput = z.infer<typeof generateEstimateInputSchema>;
export type AdjustEstimateInput = z.infer<typeof adjustEstimateInputSchema>;
export type RateCardUpdate = z.infer<typeof rateCardUpdateSchema>;