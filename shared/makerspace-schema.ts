import { z } from 'zod';
import { pgTable, text, integer, timestamp, boolean, decimal, serial, jsonb } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { createInsertSchema, createSelectSchema } from 'drizzle-zod';

// Makerspaces table - US furniture-focused makerspaces
export const makerspaces = pgTable('makerspaces', {
  id: serial('id').primaryKey(),
  facilityName: text('facility_name').notNull(),
  city: text('city').notNull(),
  state: text('state').notNull(),
  address: text('address').notNull(),
  website: text('website'),
  phone: text('phone'),
  
  // Cost structure
  monthlyCostMin: decimal('monthly_cost_min', { precision: 8, scale: 2 }),
  monthlyCostMax: decimal('monthly_cost_max', { precision: 8, scale: 2 }),
  hourlyRate: decimal('hourly_rate', { precision: 6, scale: 2 }), // For day passes
  dailyRate: decimal('daily_rate', { precision: 6, scale: 2 }),
  
  // Facility details
  hoursOperation: text('hours_operation'), // "24/7", "Varies", etc.
  foundedYear: integer('founded_year'),
  spaceSqFt: integer('space_sq_ft'),
  
  // Woodworking capabilities (essential for furniture builders)
  woodworkingFocus: text('woodworking_focus', { 
    enum: ['low', 'medium', 'high', 'very_high'] 
  }).default('medium').notNull(),
  cncAvailable: boolean('cnc_available').default(false),
  access24_7: boolean('access_24_7').default(false),
  storageAvailable: text('storage_available'), // "Personal/Project", "Member Storage", etc.
  safetyTrainingRequired: boolean('safety_training_required').default(true),
  classesOffered: text('classes_offered'), // "Beginner-Advanced", "All Levels", etc.
  specialization: text('specialization'), // "Multi-discipline", "Woodworking Focused", etc.
  
  // Equipment available
  equipment: jsonb('equipment').$type<{
    tableSaws: boolean;
    jointers: boolean;
    planers: boolean;
    bandSaws: boolean;
    dustCollection: boolean;
    cncRouter: boolean;
    laserCutter: boolean;
    printer3D: boolean;
    welding: boolean;
    [key: string]: boolean;
  }>(),
  
  // Geographic and contact
  latitude: decimal('latitude', { precision: 10, scale: 8 }),
  longitude: decimal('longitude', { precision: 11, scale: 8 }),
  
  // Status and verification
  isActive: boolean('is_active').default(true),
  isVerified: boolean('is_verified').default(false),
  lastVerified: timestamp('last_verified'),
  
  // Additional metadata
  notes: text('notes'),
  tags: jsonb('tags').$type<string[]>(), // ["family_friendly", "budget", "premium", etc.]
  
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

// Builder-Makerspace associations - which makerspaces builders belong to
export const builderMakerspaces = pgTable('builder_makerspaces', {
  id: serial('id').primaryKey(),
  builderId: text('builder_id').notNull(),
  makerspaceId: integer('makerspace_id').notNull().references(() => makerspaces.id),
  
  // Membership details
  membershipType: text('membership_type'), // "Full", "Basic", "Day Pass", "Premium"
  membershipStatus: text('membership_status', { 
    enum: ['active', 'inactive', 'pending', 'suspended'] 
  }).default('active').notNull(),
  memberSince: timestamp('member_since'),
  membershipExpiry: timestamp('membership_expiry'),
  
  // Builder-specific rates (if negotiated)
  customHourlyRate: decimal('custom_hourly_rate', { precision: 6, scale: 2 }),
  customDailyRate: decimal('custom_daily_rate', { precision: 6, scale: 2 }),
  customMonthlyRate: decimal('custom_monthly_rate', { precision: 8, scale: 2 }),
  
  // Access level
  accessLevel: text('access_level', { 
    enum: ['basic', 'full', 'premium', 'instructor'] 
  }).default('basic').notNull(),
  has24_7Access: boolean('has_24_7_access').default(false),
  hasStorageAccess: boolean('has_storage_access').default(false),
  
  // Training certifications
  certifications: jsonb('certifications').$type<string[]>(), // ["table_saw", "cnc", "welding"]
  
  // Notes
  notes: text('notes'),
  
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

// Project-Makerspace associations - when builders use makerspaces for specific projects
export const projectMakerspaces = pgTable('project_makerspaces', {
  id: serial('id').primaryKey(),
  projectId: text('project_id').notNull(), // Could be design_plan_id or order_id
  projectType: text('project_type', { 
    enum: ['design_plan', 'custom_order', 'inventory_piece'] 
  }).notNull(),
  builderId: text('builder_id').notNull(),
  makerspaceId: integer('makerspace_id').notNull().references(() => makerspaces.id),
  
  // Usage tracking
  startDate: timestamp('start_date'),
  endDate: timestamp('end_date'),
  estimatedHours: decimal('estimated_hours', { precision: 8, scale: 2 }),
  actualHours: decimal('actual_hours', { precision: 8, scale: 2 }),
  
  // Cost tracking
  hourlyRate: decimal('hourly_rate', { precision: 6, scale: 2 }).notNull(),
  dailyRate: decimal('daily_rate', { precision: 6, scale: 2 }),
  totalCost: decimal('total_cost', { precision: 10, scale: 2 }),
  
  // Usage details
  spacesUsed: jsonb('spaces_used').$type<string[]>(), // ["woodshop", "cnc_room", "assembly_area"]
  equipmentUsed: jsonb('equipment_used').$type<string[]>(), // ["table_saw", "cnc_router", "band_saw"]
  
  // Storage usage
  storageUsed: boolean('storage_used').default(false),
  storageCost: decimal('storage_cost', { precision: 8, scale: 2 }),
  storageStartDate: timestamp('storage_start_date'),
  storageEndDate: timestamp('storage_end_date'),
  
  // Status
  status: text('status', { 
    enum: ['planned', 'active', 'completed', 'cancelled'] 
  }).default('planned').notNull(),
  
  // Notes and feedback
  notes: text('notes'),
  builderRating: integer('builder_rating'), // 1-5 stars for makerspace experience
  makerspaceRating: integer('makerspace_rating'), // 1-5 stars for builder behavior
  
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

// Buyer-Makerspace associations - when buyers visit or are associated with makerspaces
export const buyerMakerspaces = pgTable('buyer_makerspaces', {
  id: serial('id').primaryKey(),
  buyerId: text('buyer_id').notNull(),
  makerspaceId: integer('makerspace_id').notNull().references(() => makerspaces.id),
  
  // Association type
  associationType: text('association_type', { 
    enum: ['tour_visitor', 'class_participant', 'project_observer', 'member'] 
  }).notNull(),
  
  // Visit/participation details
  visitDate: timestamp('visit_date'),
  projectId: text('project_id'), // If associated with a specific furniture project
  
  // If they took classes or workshops
  classesAttended: jsonb('classes_attended').$type<Array<{
    className: string;
    date: string;
    instructor: string;
    rating?: number;
  }>>(),
  
  // Notes
  notes: text('notes'),
  
  createdAt: timestamp('created_at').defaultNow().notNull()
});

// Pieces-Makerspace associations - track which furniture pieces were made at which makerspaces
export const pieceMakerspaces = pgTable('piece_makerspaces', {
  id: serial('id').primaryKey(),
  pieceId: text('piece_id').notNull(), // Reference to furniture piece/inventory
  makerspaceId: integer('makerspace_id').notNull().references(() => makerspaces.id),
  builderId: text('builder_id').notNull(),
  
  // Build details
  buildStartDate: timestamp('build_start_date'),
  buildEndDate: timestamp('build_end_date'),
  hoursSpent: decimal('hours_spent', { precision: 8, scale: 2 }),
  
  // Cost breakdown
  makerspaceHourlyRate: decimal('makerspace_hourly_rate', { precision: 6, scale: 2 }),
  totalMakerspaceCost: decimal('total_makerspace_cost', { precision: 10, scale: 2 }),
  storageCost: decimal('storage_cost', { precision: 8, scale: 2 }),
  materialStorageCost: decimal('material_storage_cost', { precision: 8, scale: 2 }),
  
  // Documentation
  buildPhotos: jsonb('build_photos').$type<Array<{
    url: string;
    caption: string;
    stage: string;
    date: string;
  }>>(),
  
  // Equipment and techniques used
  equipmentUsed: jsonb('equipment_used').$type<string[]>(),
  techniquesUsed: jsonb('techniques_used').$type<string[]>(),
  
  // Quality and feedback
  pieceQualityRating: integer('piece_quality_rating'), // 1-5 stars
  makerspaceExperience: text('makerspace_experience'),
  
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

// Relations
export const makerspaceRelations = relations(makerspaces, ({ many }) => ({
  builderMemberships: many(builderMakerspaces),
  projectUsages: many(projectMakerspaces),
  buyerAssociations: many(buyerMakerspaces),
  piecesBuilt: many(pieceMakerspaces)
}));

export const builderMakerspaceRelations = relations(builderMakerspaces, ({ one }) => ({
  makerspace: one(makerspaces, { 
    fields: [builderMakerspaces.makerspaceId], 
    references: [makerspaces.id] 
  })
}));

export const projectMakerspaceRelations = relations(projectMakerspaces, ({ one }) => ({
  makerspace: one(makerspaces, { 
    fields: [projectMakerspaces.makerspaceId], 
    references: [makerspaces.id] 
  })
}));

export const buyerMakerspaceRelations = relations(buyerMakerspaces, ({ one }) => ({
  makerspace: one(makerspaces, { 
    fields: [buyerMakerspaces.makerspaceId], 
    references: [makerspaces.id] 
  })
}));

export const pieceMakerspaceRelations = relations(pieceMakerspaces, ({ one }) => ({
  makerspace: one(makerspaces, { 
    fields: [pieceMakerspaces.makerspaceId], 
    references: [makerspaces.id] 
  })
}));

// Zod schemas
export const insertMakerspaceSchema = createInsertSchema(makerspaces).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true 
});

export const selectMakerspaceSchema = createSelectSchema(makerspaces);

export const insertBuilderMakerspaceSchema = createInsertSchema(builderMakerspaces).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true 
});

export const selectBuilderMakerspaceSchema = createSelectSchema(builderMakerspaces);

export const insertProjectMakerspaceSchema = createInsertSchema(projectMakerspaces).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true 
});

export const selectProjectMakerspaceSchema = createSelectSchema(projectMakerspaces);

// API input schemas
export const makerspaceSearchSchema = z.object({
  state: z.string().optional(),
  city: z.string().optional(),
  woodworkingFocus: z.enum(['low', 'medium', 'high', 'very_high']).optional(),
  maxMonthlyCost: z.number().positive().optional(),
  cncRequired: z.boolean().optional(),
  access24_7Required: z.boolean().optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  radiusMiles: z.number().positive().optional()
});

export const projectMakerspaceUsageSchema = z.object({
  projectId: z.string().min(1),
  projectType: z.enum(['design_plan', 'custom_order', 'inventory_piece']),
  makerspaceId: z.number().int().positive(),
  estimatedHours: z.number().positive(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  spacesUsed: z.array(z.string()).optional(),
  equipmentUsed: z.array(z.string()).optional(),
  storageUsed: z.boolean().default(false),
  notes: z.string().optional()
});

export const makerspaceAssociationSchema = z.object({
  makerspaceId: z.number().int().positive(),
  membershipType: z.string().optional(),
  accessLevel: z.enum(['basic', 'full', 'premium', 'instructor']).default('basic'),
  customHourlyRate: z.number().positive().optional(),
  customDailyRate: z.number().positive().optional(),
  customMonthlyRate: z.number().positive().optional(),
  certifications: z.array(z.string()).optional(),
  notes: z.string().optional()
});

// Types
export type Makerspace = typeof makerspaces.$inferSelect;
export type InsertMakerspace = z.infer<typeof insertMakerspaceSchema>;
export type BuilderMakerspace = typeof builderMakerspaces.$inferSelect;
export type InsertBuilderMakerspace = z.infer<typeof insertBuilderMakerspaceSchema>;
export type ProjectMakerspace = typeof projectMakerspaces.$inferSelect;
export type InsertProjectMakerspace = z.infer<typeof insertProjectMakerspaceSchema>;
export type BuyerMakerspace = typeof buyerMakerspaces.$inferSelect;
export type PieceMakerspace = typeof pieceMakerspaces.$inferSelect;

export type MakerspaceSearch = z.infer<typeof makerspaceSearchSchema>;
export type ProjectMakerspaceUsage = z.infer<typeof projectMakerspaceUsageSchema>;
export type MakerspaceAssociation = z.infer<typeof makerspaceAssociationSchema>;