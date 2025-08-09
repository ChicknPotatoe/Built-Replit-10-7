import { z } from 'zod';
import { pgTable, text, integer, timestamp, boolean, decimal, serial } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { createInsertSchema, createSelectSchema } from 'drizzle-zod';

// Design Plans table
export const designPlans = pgTable('design_plans', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description'),
  designImageUrl: text('design_image_url'),
  builderId: text('builder_id').notNull(),
  buyerId: text('buyer_id'),
  orderId: integer('order_id'),
  status: text('status', { 
    enum: ['draft', 'pending_approval', 'approved', 'in_progress', 'completed', 'cancelled'] 
  }).default('draft').notNull(),
  totalEstimatedHours: decimal('total_estimated_hours', { precision: 8, scale: 2 }),
  totalActualHours: decimal('total_actual_hours', { precision: 8, scale: 2 }).default('0'),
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
  title: text('title').notNull(),
  description: text('description'),
  estimatedHours: decimal('estimated_hours', { precision: 6, scale: 2 }),
  actualHours: decimal('actual_hours', { precision: 6, scale: 2 }).default('0'),
  status: text('status', { 
    enum: ['pending', 'in_progress', 'completed', 'skipped'] 
  }).default('pending').notNull(),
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
  photoUrl: text('photo_url').notNull(),
  caption: text('caption'),
  uploadedBy: text('uploaded_by').notNull(), // userId
  uploadedAt: timestamp('uploaded_at').defaultNow().notNull()
});

// Time Tracking table
export const timeTracking = pgTable('time_tracking', {
  id: serial('id').primaryKey(),
  stepId: integer('step_id').references(() => designPlanSteps.id, { onDelete: 'cascade' }).notNull(),
  builderId: text('builder_id').notNull(),
  startTime: timestamp('start_time').notNull(),
  endTime: timestamp('end_time'),
  duration: decimal('duration', { precision: 6, scale: 2 }), // hours
  description: text('description'),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

// Relations
export const designPlanRelations = relations(designPlans, ({ many, one }) => ({
  steps: many(designPlanSteps),
  // order: one(orders, { fields: [designPlans.orderId], references: [orders.id] })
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

// Zod schemas
export const insertDesignPlanSchema = createInsertSchema(designPlans).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true,
  totalActualHours: true,
  actualCompletionDate: true
});

export const selectDesignPlanSchema = createSelectSchema(designPlans);

export const insertDesignPlanStepSchema = createInsertSchema(designPlanSteps).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true,
  actualHours: true,
  startedAt: true,
  completedAt: true
});

export const selectDesignPlanStepSchema = createSelectSchema(designPlanSteps);

export const insertStepPhotoSchema = createInsertSchema(stepPhotos).omit({ 
  id: true, 
  uploadedAt: true 
});

export const selectStepPhotoSchema = createSelectSchema(stepPhotos);

export const insertTimeTrackingSchema = createInsertSchema(timeTracking).omit({ 
  id: true, 
  createdAt: true,
  duration: true
});

export const selectTimeTrackingSchema = createSelectSchema(timeTracking);

// API input/output schemas
export const generatePlanStepsInputSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  designImageUrl: z.string().optional(),
  complexity: z.enum(['simple', 'moderate', 'complex']).default('moderate'),
  materials: z.array(z.string()).optional(),
  specialRequirements: z.string().optional()
});

export const updateStepStatusSchema = z.object({
  status: z.enum(['pending', 'in_progress', 'completed', 'skipped']),
  notes: z.string().optional()
});

export const timeTrackingActionSchema = z.object({
  action: z.enum(['start', 'stop']),
  description: z.string().optional()
});

// Types
export type DesignPlan = typeof designPlans.$inferSelect;
export type InsertDesignPlan = z.infer<typeof insertDesignPlanSchema>;
export type DesignPlanStep = typeof designPlanSteps.$inferSelect;
export type InsertDesignPlanStep = z.infer<typeof insertDesignPlanStepSchema>;
export type StepPhoto = typeof stepPhotos.$inferSelect;
export type InsertStepPhoto = z.infer<typeof insertStepPhotoSchema>;
export type TimeTracking = typeof timeTracking.$inferSelect;
export type InsertTimeTracking = z.infer<typeof insertTimeTrackingSchema>;

export type GeneratePlanStepsInput = z.infer<typeof generatePlanStepsInputSchema>;
export type UpdateStepStatus = z.infer<typeof updateStepStatusSchema>;
export type TimeTrackingAction = z.infer<typeof timeTrackingActionSchema>;