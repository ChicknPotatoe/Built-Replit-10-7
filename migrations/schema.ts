import { pgTable, foreignKey, serial, uuid, varchar, text, boolean, timestamp, index, jsonb, unique, integer, numeric, date } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"



export const messages = pgTable("messages", {
	id: serial().primaryKey().notNull(),
	orderId: uuid("order_id").notNull(),
	senderId: varchar("sender_id").notNull(),
	receiverId: varchar("receiver_id").notNull(),
	content: text().notNull(),
	imageUrls: text("image_urls").array(),
	isRead: boolean("is_read").default(false),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.orderId],
			foreignColumns: [orders.id],
			name: "messages_order_id_orders_id_fk"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.senderId],
			foreignColumns: [users.id],
			name: "messages_sender_id_users_id_fk"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.receiverId],
			foreignColumns: [users.id],
			name: "messages_receiver_id_users_id_fk"
		}).onDelete("cascade"),
]);

export const orderUpdates = pgTable("order_updates", {
	id: serial().primaryKey().notNull(),
	orderId: uuid("order_id").notNull(),
	senderId: varchar("sender_id").notNull(),
	message: text().notNull(),
	imageUrls: text("image_urls").array(),
	milestone: varchar(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.orderId],
			foreignColumns: [orders.id],
			name: "order_updates_order_id_orders_id_fk"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.senderId],
			foreignColumns: [users.id],
			name: "order_updates_sender_id_users_id_fk"
		}).onDelete("cascade"),
]);

export const sessions = pgTable("sessions", {
	sid: varchar().primaryKey().notNull(),
	sess: jsonb().notNull(),
	expire: timestamp({ mode: 'string' }).notNull(),
}, (table) => [
	index("IDX_session_expire").using("btree", table.expire.asc().nullsLast().op("timestamp_ops")),
]);

export const furnitureRatings = pgTable("furniture_ratings", {
	id: serial().primaryKey().notNull(),
	userId: varchar("user_id").notNull(),
	furnitureId: varchar("furniture_id").notNull(),
	furnitureType: varchar("furniture_type").notNull(),
	rating: varchar().notNull(),
	furnitureData: jsonb("furniture_data"),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "furniture_ratings_user_id_users_id_fk"
		}).onDelete("cascade"),
]);

export const users = pgTable("users", {
	id: varchar().primaryKey().notNull(),
	email: varchar(),
	firstName: varchar("first_name"),
	lastName: varchar("last_name"),
	profileImageUrl: varchar("profile_image_url"),
	userType: varchar("user_type").default('buyer').notNull(),
	stripeCustomerId: varchar("stripe_customer_id"),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	unique("users_email_unique").on(table.email),
]);

export const orders = pgTable("orders", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	buyerId: varchar("buyer_id").notNull(),
	builderId: integer("builder_id"),
	title: varchar().notNull(),
	description: text().notNull(),
	category: varchar(),
	budget: numeric({ precision: 10, scale:  2 }),
	materials: text().array(),
	dimensions: text(),
	imageUrls: text("image_urls").array(),
	status: varchar().default('pending').notNull(),
	quotedPrice: numeric("quoted_price", { precision: 10, scale:  2 }),
	finalPrice: numeric("final_price", { precision: 10, scale:  2 }),
	estimatedCompletion: timestamp("estimated_completion", { mode: 'string' }),
	actualCompletion: timestamp("actual_completion", { mode: 'string' }),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.buyerId],
			foreignColumns: [users.id],
			name: "orders_buyer_id_users_id_fk"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.builderId],
			foreignColumns: [builders.id],
			name: "orders_builder_id_builders_id_fk"
		}).onDelete("cascade"),
]);

export const portfolioItems = pgTable("portfolio_items", {
	id: serial().primaryKey().notNull(),
	builderId: integer("builder_id").notNull(),
	title: varchar().notNull(),
	description: text(),
	imageUrl: varchar("image_url").notNull(),
	category: varchar(),
	materials: text().array(),
	price: numeric({ precision: 10, scale:  2 }),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.builderId],
			foreignColumns: [builders.id],
			name: "portfolio_items_builder_id_builders_id_fk"
		}).onDelete("cascade"),
]);

export const reviews = pgTable("reviews", {
	id: serial().primaryKey().notNull(),
	orderId: uuid("order_id").notNull(),
	builderId: integer("builder_id").notNull(),
	buyerId: varchar("buyer_id").notNull(),
	rating: integer().notNull(),
	comment: text(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.orderId],
			foreignColumns: [orders.id],
			name: "reviews_order_id_orders_id_fk"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.builderId],
			foreignColumns: [builders.id],
			name: "reviews_builder_id_builders_id_fk"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.buyerId],
			foreignColumns: [users.id],
			name: "reviews_buyer_id_users_id_fk"
		}).onDelete("cascade"),
]);

export const builderApplications = pgTable("builder_applications", {
	id: serial().primaryKey().notNull(),
	userId: varchar("user_id").notNull(),
	builderId: integer("builder_id"),
	applicationType: varchar("application_type").notNull(),
	businessName: varchar("business_name").notNull(),
	businessAddress: varchar("business_address").notNull(),
	businessPhone: varchar("business_phone").notNull(),
	instagramHandle: varchar("instagram_handle"),
	websiteUrl: varchar("website_url"),
	additionalInfo: text("additional_info").notNull(),
	status: varchar().default('pending').notNull(),
	adminNotes: text("admin_notes"),
	reviewedAt: timestamp("reviewed_at", { mode: 'string' }),
	reviewedBy: varchar("reviewed_by"),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "builder_applications_user_id_users_id_fk"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.builderId],
			foreignColumns: [builders.id],
			name: "builder_applications_builder_id_builders_id_fk"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.reviewedBy],
			foreignColumns: [users.id],
			name: "builder_applications_reviewed_by_users_id_fk"
		}),
]);

export const builderQueues = pgTable("builder_queues", {
	id: serial().primaryKey().notNull(),
	builderId: integer("builder_id").notNull(),
	orderId: uuid("order_id").notNull(),
	position: integer().notNull(),
	estimatedStartDate: timestamp("estimated_start_date", { mode: 'string' }),
	estimatedCompletionDate: timestamp("estimated_completion_date", { mode: 'string' }),
	estimatedHours: numeric("estimated_hours", { precision: 8, scale:  2 }),
	materialsOrderedDate: timestamp("materials_ordered_date", { mode: 'string' }),
	materialsReceivedDate: timestamp("materials_received_date", { mode: 'string' }),
	progressPercentage: integer("progress_percentage").default(0),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.builderId],
			foreignColumns: [builders.id],
			name: "builder_queues_builder_id_builders_id_fk"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.orderId],
			foreignColumns: [orders.id],
			name: "builder_queues_order_id_orders_id_fk"
		}).onDelete("cascade"),
]);

export const builtHubs = pgTable("built_hubs", {
	id: serial().primaryKey().notNull(),
	name: varchar().notNull(),
	location: varchar().notNull(),
	zipCode: varchar("zip_code").notNull(),
	latitude: numeric({ precision: 10, scale:  8 }),
	longitude: numeric({ precision: 11, scale:  8 }),
	serviceRadius: integer("service_radius").default(50),
	capabilities: text().array(),
	materialTypes: text("material_types").array(),
	maxDimensions: jsonb("max_dimensions"),
	isActive: boolean("is_active").default(true),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
});

export const alternativeOptions = pgTable("alternative_options", {
	id: serial().primaryKey().notNull(),
	orderId: uuid("order_id").notNull(),
	source: varchar().notNull(),
	productName: varchar("product_name").notNull(),
	productUrl: varchar("product_url"),
	imageUrl: varchar("image_url"),
	price: numeric({ precision: 10, scale:  2 }),
	designMatchScore: integer("design_match_score"),
	functionalMatchScore: integer("functional_match_score"),
	overallMatchScore: integer("overall_match_score"),
	estimatedDeliveryDays: integer("estimated_delivery_days"),
	shippingCost: numeric("shipping_cost", { precision: 10, scale:  2 }),
	returnPolicy: text("return_policy"),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.orderId],
			foreignColumns: [orders.id],
			name: "alternative_options_order_id_orders_id_fk"
		}).onDelete("cascade"),
]);

export const marketplaceMessages = pgTable("marketplace_messages", {
	id: serial().primaryKey().notNull(),
	inquiryId: integer("inquiry_id").notNull(),
	senderId: varchar("sender_id").notNull(),
	message: text().notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.inquiryId],
			foreignColumns: [marketplaceInquiries.id],
			name: "marketplace_messages_inquiry_id_marketplace_inquiries_id_fk"
		}),
	foreignKey({
			columns: [table.senderId],
			foreignColumns: [users.id],
			name: "marketplace_messages_sender_id_users_id_fk"
		}),
]);

export const marketplaceTransactions = pgTable("marketplace_transactions", {
	id: serial().primaryKey().notNull(),
	listingId: integer("listing_id").notNull(),
	inquiryId: integer("inquiry_id").notNull(),
	buyerId: varchar("buyer_id").notNull(),
	sellerId: varchar("seller_id").notNull(),
	agreedPrice: numeric("agreed_price", { precision: 10, scale:  2 }).notNull(),
	deliveryMethod: varchar("delivery_method", { length: 50 }).notNull(),
	deliveryCost: numeric("delivery_cost", { precision: 10, scale:  2 }),
	totalAmount: numeric("total_amount", { precision: 10, scale:  2 }).notNull(),
	stripePaymentIntentId: varchar("stripe_payment_intent_id"),
	status: varchar({ length: 50 }).default('pending').notNull(),
	deliveryDate: timestamp("delivery_date", { mode: 'string' }),
	completedAt: timestamp("completed_at", { mode: 'string' }),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.listingId],
			foreignColumns: [marketplaceListings.id],
			name: "marketplace_transactions_listing_id_marketplace_listings_id_fk"
		}),
	foreignKey({
			columns: [table.inquiryId],
			foreignColumns: [marketplaceInquiries.id],
			name: "marketplace_transactions_inquiry_id_marketplace_inquiries_id_fk"
		}),
	foreignKey({
			columns: [table.buyerId],
			foreignColumns: [users.id],
			name: "marketplace_transactions_buyer_id_users_id_fk"
		}),
	foreignKey({
			columns: [table.sellerId],
			foreignColumns: [users.id],
			name: "marketplace_transactions_seller_id_users_id_fk"
		}),
]);

export const designAnalyses = pgTable("design_analyses", {
	id: serial().primaryKey().notNull(),
	orderId: uuid("order_id").notNull(),
	originalDescription: text("original_description").notNull(),
	imageUrls: text("image_urls").array(),
	designComplexity: varchar("design_complexity"),
	materialRequirements: jsonb("material_requirements"),
	estimatedDimensions: jsonb("estimated_dimensions"),
	constructionSteps: jsonb("construction_steps"),
	hubFeasible: boolean("hub_feasible").default(false),
	hubLimitations: text("hub_limitations").array(),
	hubRedesignSuggestions: text("hub_redesign_suggestions"),
	hubEstimatedCost: numeric("hub_estimated_cost", { precision: 10, scale:  2 }),
	hubEstimatedDays: integer("hub_estimated_days"),
	onlineMatches: jsonb("online_matches"),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.orderId],
			foreignColumns: [orders.id],
			name: "design_analyses_order_id_orders_id_fk"
		}).onDelete("cascade"),
]);

export const tradeoffAnalyses = pgTable("tradeoff_analyses", {
	id: serial().primaryKey().notNull(),
	orderId: uuid("order_id").notNull(),
	builderEstimatedCost: numeric("builder_estimated_cost", { precision: 10, scale:  2 }),
	builderEstimatedDays: integer("builder_estimated_days"),
	builderQueuePosition: integer("builder_queue_position"),
	builderLocalSupportScore: integer("builder_local_support_score"),
	builderDesignFitScore: integer("builder_design_fit_score"),
	hubEstimatedCost: numeric("hub_estimated_cost", { precision: 10, scale:  2 }),
	hubEstimatedDays: integer("hub_estimated_days"),
	hubDesignFitScore: integer("hub_design_fit_score"),
	hubAvailable: boolean("hub_available").default(false),
	alternativeEstimatedCost: numeric("alternative_estimated_cost", { precision: 10, scale:  2 }),
	alternativeEstimatedDays: integer("alternative_estimated_days"),
	alternativeDesignFitScore: integer("alternative_design_fit_score"),
	alternativeSource: varchar("alternative_source"),
	recommendedOption: varchar("recommended_option"),
	recommendationReason: text("recommendation_reason"),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.orderId],
			foreignColumns: [orders.id],
			name: "tradeoff_analyses_order_id_orders_id_fk"
		}).onDelete("cascade"),
]);

export const marketplaceListings = pgTable("marketplace_listings", {
	id: serial().primaryKey().notNull(),
	sellerId: varchar("seller_id").notNull(),
	builderId: integer("builder_id"),
	orderId: uuid("order_id"),
	title: varchar({ length: 200 }).notNull(),
	description: text().notNull(),
	category: varchar({ length: 100 }).notNull(),
	originalPrice: numeric("original_price", { precision: 10, scale:  2 }),
	askingPrice: numeric("asking_price", { precision: 10, scale:  2 }).notNull(),
	estimatedValue: numeric("estimated_value", { precision: 10, scale:  2 }),
	condition: varchar({ length: 50 }).notNull(),
	dimensions: text(),
	materials: text(),
	zipCode: varchar("zip_code", { length: 10 }).notNull(),
	deliveryMethod: varchar("delivery_method", { length: 50 }).notNull(),
	deliveryCost: numeric("delivery_cost", { precision: 10, scale:  2 }),
	deliveryRadius: integer("delivery_radius"),
	images: text().array(),
	status: varchar({ length: 50 }).default('active').notNull(),
	views: integer().default(0),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.sellerId],
			foreignColumns: [users.id],
			name: "marketplace_listings_seller_id_users_id_fk"
		}),
	foreignKey({
			columns: [table.builderId],
			foreignColumns: [builders.id],
			name: "marketplace_listings_builder_id_builders_id_fk"
		}),
	foreignKey({
			columns: [table.orderId],
			foreignColumns: [orders.id],
			name: "marketplace_listings_order_id_orders_id_fk"
		}),
]);

export const marketplaceInquiries = pgTable("marketplace_inquiries", {
	id: serial().primaryKey().notNull(),
	listingId: integer("listing_id").notNull(),
	buyerId: varchar("buyer_id").notNull(),
	sellerId: varchar("seller_id").notNull(),
	offeredPrice: numeric("offered_price", { precision: 10, scale:  2 }),
	message: text(),
	status: varchar({ length: 50 }).default('pending').notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.listingId],
			foreignColumns: [marketplaceListings.id],
			name: "marketplace_inquiries_listing_id_marketplace_listings_id_fk"
		}),
	foreignKey({
			columns: [table.buyerId],
			foreignColumns: [users.id],
			name: "marketplace_inquiries_buyer_id_users_id_fk"
		}),
	foreignKey({
			columns: [table.sellerId],
			foreignColumns: [users.id],
			name: "marketplace_inquiries_seller_id_users_id_fk"
		}),
]);

export const pointsConfiguration = pgTable("points_configuration", {
	id: serial().primaryKey().notNull(),
	configKey: varchar("config_key").notNull(),
	configValue: numeric("config_value", { precision: 10, scale:  4 }).notNull(),
	description: text(),
	category: varchar().notNull(),
	isActive: boolean("is_active").default(true),
	validFrom: timestamp("valid_from", { mode: 'string' }).defaultNow(),
	validUntil: timestamp("valid_until", { mode: 'string' }),
	createdBy: varchar("created_by"),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	unique("points_configuration_config_key_key").on(table.configKey),
]);

export const builderIdVerification = pgTable("builder_id_verification", {
	id: serial().primaryKey().notNull(),
	builderId: integer("builder_id").notNull(),
	documentType: varchar("document_type").notNull(),
	documentNumber: varchar("document_number").notNull(),
	documentImageUrl: varchar("document_image_url"),
	fullName: varchar("full_name").notNull(),
	dateOfBirth: varchar("date_of_birth"),
	address: text(),
	businessLegalName: varchar("business_legal_name"),
	taxId: varchar("tax_id"),
	verificationStatus: varchar("verification_status").default('pending').notNull(),
	verifiedAt: timestamp("verified_at", { mode: 'string' }),
	verifiedBy: varchar("verified_by"),
	expiresAt: timestamp("expires_at", { mode: 'string' }),
	rejectionReason: text("rejection_reason"),
	metadata: jsonb(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.builderId],
			foreignColumns: [builders.id],
			name: "builder_id_verification_builder_id_fkey"
		}).onDelete("cascade"),
]);

export const builderPointsSummary = pgTable("builder_points_summary", {
	id: serial().primaryKey().notNull(),
	builderId: integer("builder_id").notNull(),
	totalPoints: numeric("total_points", { precision: 12, scale:  2 }).default('0'),
	availablePoints: numeric("available_points", { precision: 12, scale:  2 }).default('0'),
	lifetimePoints: numeric("lifetime_points", { precision: 12, scale:  2 }).default('0'),
	piecesBuilt: integer("pieces_built").default(0),
	revenueGenerated: numeric("revenue_generated", { precision: 12, scale:  2 }).default('0'),
	activeMonths: integer("active_months").default(0),
	currentTier: varchar("current_tier").default('Bronze'),
	tierPoints: numeric("tier_points", { precision: 12, scale:  2 }).default('0'),
	votingPower: numeric("voting_power", { precision: 12, scale:  2 }).default('0'),
	lastCalculatedAt: timestamp("last_calculated_at", { mode: 'string' }).defaultNow(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.builderId],
			foreignColumns: [builders.id],
			name: "builder_points_summary_builder_id_fkey"
		}).onDelete("cascade"),
	unique("builder_points_summary_builder_id_key").on(table.builderId),
]);

export const pointsTransactions = pgTable("points_transactions", {
	id: serial().primaryKey().notNull(),
	builderId: integer("builder_id").notNull(),
	pointType: varchar("point_type").notNull(),
	points: numeric({ precision: 10, scale:  2 }).notNull(),
	description: text(),
	status: varchar().default('pending').notNull(),
	referenceId: varchar("reference_id"),
	referenceTable: varchar("reference_table"),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	reviewedBy: varchar("reviewed_by"),
	reviewedAt: timestamp("reviewed_at", { mode: 'string' }),
	reviewNotes: text("review_notes"),
}, (table) => [
	foreignKey({
			columns: [table.builderId],
			foreignColumns: [builders.id],
			name: "points_transactions_builder_id_fkey"
		}).onDelete("cascade"),
]);

export const pointsRedemptions = pgTable("points_redemptions", {
	id: serial().primaryKey().notNull(),
	builderId: integer("builder_id").notNull(),
	rewardId: integer("reward_id").notNull(),
	pointsSpent: numeric("points_spent", { precision: 10, scale:  2 }).notNull(),
	status: varchar().default('pending').notNull(),
	shippingAddress: text("shipping_address"),
	notes: text(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	processedAt: timestamp("processed_at", { mode: 'string' }),
	trackingNumber: varchar("tracking_number"),
}, (table) => [
	foreignKey({
			columns: [table.builderId],
			foreignColumns: [builders.id],
			name: "points_redemptions_builder_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.rewardId],
			foreignColumns: [pointsRewards.id],
			name: "points_redemptions_reward_id_fkey"
		}),
]);

export const pointsRewards = pgTable("points_rewards", {
	id: serial().primaryKey().notNull(),
	title: varchar().notNull(),
	description: text(),
	category: varchar().notNull(),
	pointsCost: numeric("points_cost", { precision: 10, scale:  2 }).notNull(),
	cashValue: numeric("cash_value", { precision: 10, scale:  2 }),
	rewardType: varchar("reward_type").notNull(),
	imageUrl: varchar("image_url"),
	availableQuantity: integer("available_quantity"),
	maxRedemptionsPerBuilder: integer("max_redemptions_per_builder").default(1),
	tierRequirement: varchar("tier_requirement"),
	isActive: boolean("is_active").default(true),
	isSpecialEvent: boolean("is_special_event").default(false),
	eventStartDate: timestamp("event_start_date", { mode: 'string' }),
	eventEndDate: timestamp("event_end_date", { mode: 'string' }),
	redemptionInstructions: text("redemption_instructions"),
	metadata: jsonb(),
	createdBy: varchar("created_by"),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
});

export const builderVestingAssignments = pgTable("builder_vesting_assignments", {
	id: serial().primaryKey().notNull(),
	builderId: integer("builder_id").notNull(),
	vestingScheduleId: integer("vesting_schedule_id").notNull(),
	startDate: timestamp("start_date", { mode: 'string' }).notNull(),
	totalPointsAllocated: numeric("total_points_allocated", { precision: 10, scale:  2 }).notNull(),
	vestedPoints: numeric("vested_points", { precision: 10, scale:  2 }).default('0'),
	unvestedPoints: numeric("unvested_points", { precision: 10, scale:  2 }).default('0'),
	lastVestingCalculation: timestamp("last_vesting_calculation", { mode: 'string' }),
	isActive: boolean("is_active").default(true),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.builderId],
			foreignColumns: [builders.id],
			name: "builder_vesting_assignments_builder_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.vestingScheduleId],
			foreignColumns: [vestingSchedules.id],
			name: "builder_vesting_assignments_vesting_schedule_id_fkey"
		}),
]);

export const vestingSchedules = pgTable("vesting_schedules", {
	id: serial().primaryKey().notNull(),
	scheduleName: varchar("schedule_name").notNull(),
	vestingType: varchar("vesting_type").notNull(),
	cliffPeriodMonths: integer("cliff_period_months").default(0),
	totalVestingMonths: integer("total_vesting_months").notNull(),
	vestingPercentage: numeric("vesting_percentage", { precision: 5, scale:  2 }).default('100.00').notNull(),
	milestoneCriteria: jsonb("milestone_criteria"),
	isActive: boolean("is_active").default(true),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
});

export const builderNotifications = pgTable("builder_notifications", {
	id: serial().primaryKey().notNull(),
	builderId: integer("builder_id"),
	type: varchar({ length: 50 }).notNull(),
	title: varchar({ length: 255 }).notNull(),
	message: text().notNull(),
	data: jsonb().default({}),
	read: boolean().default(false),
	actionRequired: boolean("action_required").default(false),
	priority: varchar({ length: 20 }).default('medium'),
	expiresAt: timestamp("expires_at", { mode: 'string' }),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
	notifiedAt: timestamp("notified_at", { mode: 'string' }),
}, (table) => [
	foreignKey({
			columns: [table.builderId],
			foreignColumns: [builders.id],
			name: "builder_notifications_builder_id_fkey"
		}).onDelete("cascade"),
]);

export const adminAccounts = pgTable("admin_accounts", {
	id: serial().primaryKey().notNull(),
	email: varchar({ length: 255 }).notNull(),
	passwordHash: varchar("password_hash", { length: 255 }).notNull(),
	name: varchar({ length: 100 }).notNull(),
	role: varchar({ length: 50 }).default('admin').notNull(),
	isActive: boolean("is_active").default(true).notNull(),
	lastLoginAt: timestamp("last_login_at", { mode: 'string' }),
	createdBy: integer("created_by"),
	createdAt: timestamp("created_at", { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`),
	updatedAt: timestamp("updated_at", { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`),
}, (table) => [
	foreignKey({
			columns: [table.createdBy],
			foreignColumns: [table.id],
			name: "admin_accounts_created_by_fkey"
		}),
	unique("admin_accounts_email_key").on(table.email),
]);

export const adminSessions = pgTable("admin_sessions", {
	id: varchar({ length: 128 }).primaryKey().notNull(),
	adminId: integer("admin_id").notNull(),
	data: jsonb(),
	expiresAt: timestamp("expires_at", { mode: 'string' }).notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`),
}, (table) => [
	foreignKey({
			columns: [table.adminId],
			foreignColumns: [adminAccounts.id],
			name: "admin_sessions_admin_id_fkey"
		}).onDelete("cascade"),
]);

export const featureFlags = pgTable("feature_flags", {
	id: serial().primaryKey().notNull(),
	key: varchar({ length: 100 }).notNull(),
	name: varchar({ length: 200 }).notNull(),
	description: text(),
	enabled: boolean().default(false).notNull(),
	configData: jsonb("config_data"),
	createdBy: integer("created_by"),
	updatedBy: integer("updated_by"),
	createdAt: timestamp("created_at", { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`),
	updatedAt: timestamp("updated_at", { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`),
}, (table) => [
	foreignKey({
			columns: [table.createdBy],
			foreignColumns: [adminAccounts.id],
			name: "feature_flags_created_by_fkey"
		}),
	foreignKey({
			columns: [table.updatedBy],
			foreignColumns: [adminAccounts.id],
			name: "feature_flags_updated_by_fkey"
		}),
	unique("feature_flags_key_key").on(table.key),
]);

export const adminActivityLog = pgTable("admin_activity_log", {
	id: serial().primaryKey().notNull(),
	adminId: integer("admin_id").notNull(),
	action: varchar({ length: 100 }).notNull(),
	targetType: varchar("target_type", { length: 50 }),
	targetId: varchar("target_id", { length: 50 }),
	details: jsonb(),
	ipAddress: varchar("ip_address", { length: 45 }),
	userAgent: text("user_agent"),
	createdAt: timestamp("created_at", { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`),
}, (table) => [
	foreignKey({
			columns: [table.adminId],
			foreignColumns: [adminAccounts.id],
			name: "admin_activity_log_admin_id_fkey"
		}).onDelete("cascade"),
]);

export const adminTasks = pgTable("admin_tasks", {
	id: serial().primaryKey().notNull(),
	taskType: varchar("task_type").notNull(),
	title: varchar().notNull(),
	description: text().notNull(),
	priority: varchar().default('medium'),
	status: varchar().default('pending'),
	userId: varchar("user_id"),
	builderId: integer("builder_id"),
	orderId: varchar("order_id"),
	assignedTo: integer("assigned_to"),
	createdBy: integer("created_by"),
	completedBy: integer("completed_by"),
	dueDate: date("due_date"),
	completedAt: timestamp("completed_at", { mode: 'string' }),
	notes: text(),
	metadata: jsonb(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
});

export const siteUsageLog = pgTable("site_usage_log", {
	id: serial().primaryKey().notNull(),
	eventType: varchar("event_type").notNull(),
	userId: varchar("user_id"),
	builderId: integer("builder_id"),
	orderId: varchar("order_id"),
	sessionId: varchar("session_id"),
	metadata: jsonb(),
	ipAddress: varchar("ip_address"),
	userAgent: text("user_agent"),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
});

export const usageAnalytics = pgTable("usage_analytics", {
	id: serial().primaryKey().notNull(),
	date: varchar().notNull(),
	period: varchar().default('daily'),
	newUserRegistrations: integer("new_user_registrations").default(0),
	newBuilderRegistrations: integer("new_builder_registrations").default(0),
	activeUsers: integer("active_users").default(0),
	activeBuilders: integer("active_builders").default(0),
	ordersCreated: integer("orders_created").default(0),
	ordersCompleted: integer("orders_completed").default(0),
	ordersCancelled: integer("orders_cancelled").default(0),
	totalOrderValue: numeric("total_order_value", { precision: 10, scale:  2 }).default('0.00'),
	buildersVerified: integer("builders_verified").default(0),
	builderApplications: integer("builder_applications").default(0),
	marketplaceListings: integer("marketplace_listings").default(0),
	marketplaceSales: integer("marketplace_sales").default(0),
	marketplaceSalesValue: numeric("marketplace_sales_value", { precision: 10, scale:  2 }).default('0.00'),
	pageViews: integer("page_views").default(0),
	uniqueVisitors: integer("unique_visitors").default(0),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
});

export const builders = pgTable("builders", {
	id: serial().primaryKey().notNull(),
	userId: varchar("user_id").notNull(),
	businessName: varchar("business_name"),
	bio: text(),
	specialties: text().array(),
	location: varchar().notNull(),
	zipCode: varchar("zip_code").notNull(),
	latitude: numeric({ precision: 10, scale:  8 }),
	longitude: numeric({ precision: 11, scale:  8 }),
	hourlyRate: numeric("hourly_rate", { precision: 10, scale:  2 }),
	rating: numeric({ precision: 3, scale:  2 }).default('0'),
	reviewCount: integer("review_count").default(0),
	isActive: boolean("is_active").default(true),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
	maturity: varchar().default('Professional').notNull(),
	verified: boolean().default(false),
	instagramUrl: varchar("instagram_url"),
	status: varchar().default('identified').notNull(),
	claimedAt: timestamp("claimed_at", { mode: 'string' }),
	foundedYear: integer("founded_year"),
	claimedBy: varchar("claimed_by"),
	businessPhone: varchar("business_phone"),
	businessAddress: varchar("business_address"),
	websiteUrl: varchar("website_url"),
	additionalInfo: text("additional_info"),
	adminNotes: text("admin_notes"),
	tiktokUrl: varchar("tiktok_url"),
	isDisabled: boolean("is_disabled").default(false),
	disabledReason: text("disabled_reason"),
	disabledAt: timestamp("disabled_at", { mode: 'string' }),
	disabledBy: integer("disabled_by"),
}, (table) => [
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "builders_user_id_users_id_fk"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.claimedBy],
			foreignColumns: [users.id],
			name: "builders_claimed_by_users_id_fk"
		}),
]);
