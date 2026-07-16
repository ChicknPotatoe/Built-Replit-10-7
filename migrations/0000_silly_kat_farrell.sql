-- Current sql file was generated after introspecting the database
-- If you want to run this migration please uncomment this code before executing migrations
/*
CREATE TABLE "messages" (
        "id" serial PRIMARY KEY NOT NULL,
        "order_id" uuid NOT NULL,
        "sender_id" varchar NOT NULL,
        "receiver_id" varchar NOT NULL,
        "content" text NOT NULL,
        "image_urls" text[],
        "is_read" boolean DEFAULT false,
        "created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "order_updates" (
        "id" serial PRIMARY KEY NOT NULL,
        "order_id" uuid NOT NULL,
        "sender_id" varchar NOT NULL,
        "message" text NOT NULL,
        "image_urls" text[],
        "milestone" varchar,
        "created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "sessions" (
        "sid" varchar PRIMARY KEY NOT NULL,
        "sess" jsonb NOT NULL,
        "expire" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "furniture_ratings" (
        "id" serial PRIMARY KEY NOT NULL,
        "user_id" varchar NOT NULL,
        "furniture_id" varchar NOT NULL,
        "furniture_type" varchar NOT NULL,
        "rating" varchar NOT NULL,
        "furniture_data" jsonb,
        "created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "users" (
        "id" varchar PRIMARY KEY NOT NULL,
        "email" varchar,
        "first_name" varchar,
        "last_name" varchar,
        "profile_image_url" varchar,
        "user_type" varchar DEFAULT 'buyer' NOT NULL,
        "stripe_customer_id" varchar,
        "created_at" timestamp DEFAULT now(),
        "updated_at" timestamp DEFAULT now(),
        CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "orders" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
        "buyer_id" varchar NOT NULL,
        "builder_id" integer,
        "title" varchar NOT NULL,
        "description" text NOT NULL,
        "category" varchar,
        "budget" numeric(10, 2),
        "materials" text[],
        "dimensions" text,
        "image_urls" text[],
        "status" varchar DEFAULT 'pending' NOT NULL,
        "quoted_price" numeric(10, 2),
        "final_price" numeric(10, 2),
        "estimated_completion" timestamp,
        "actual_completion" timestamp,
        "created_at" timestamp DEFAULT now(),
        "updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "portfolio_items" (
        "id" serial PRIMARY KEY NOT NULL,
        "builder_id" integer NOT NULL,
        "title" varchar NOT NULL,
        "description" text,
        "image_url" varchar NOT NULL,
        "category" varchar,
        "materials" text[],
        "price" numeric(10, 2),
        "created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "reviews" (
        "id" serial PRIMARY KEY NOT NULL,
        "order_id" uuid NOT NULL,
        "builder_id" integer NOT NULL,
        "buyer_id" varchar NOT NULL,
        "rating" integer NOT NULL,
        "comment" text,
        "created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "builder_applications" (
        "id" serial PRIMARY KEY NOT NULL,
        "user_id" varchar NOT NULL,
        "builder_id" integer,
        "application_type" varchar NOT NULL,
        "business_name" varchar NOT NULL,
        "business_address" varchar NOT NULL,
        "business_phone" varchar NOT NULL,
        "instagram_handle" varchar,
        "website_url" varchar,
        "additional_info" text NOT NULL,
        "status" varchar DEFAULT 'pending' NOT NULL,
        "admin_notes" text,
        "reviewed_at" timestamp,
        "reviewed_by" varchar,
        "created_at" timestamp DEFAULT now(),
        "updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "builder_queues" (
        "id" serial PRIMARY KEY NOT NULL,
        "builder_id" integer NOT NULL,
        "order_id" uuid NOT NULL,
        "position" integer NOT NULL,
        "estimated_start_date" timestamp,
        "estimated_completion_date" timestamp,
        "estimated_hours" numeric(8, 2),
        "materials_ordered_date" timestamp,
        "materials_received_date" timestamp,
        "progress_percentage" integer DEFAULT 0,
        "created_at" timestamp DEFAULT now(),
        "updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "built_hubs" (
        "id" serial PRIMARY KEY NOT NULL,
        "name" varchar NOT NULL,
        "location" varchar NOT NULL,
        "zip_code" varchar NOT NULL,
        "latitude" numeric(10, 8),
        "longitude" numeric(11, 8),
        "service_radius" integer DEFAULT 50,
        "capabilities" text[],
        "material_types" text[],
        "max_dimensions" jsonb,
        "is_active" boolean DEFAULT true,
        "created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "alternative_options" (
        "id" serial PRIMARY KEY NOT NULL,
        "order_id" uuid NOT NULL,
        "source" varchar NOT NULL,
        "product_name" varchar NOT NULL,
        "product_url" varchar,
        "image_url" varchar,
        "price" numeric(10, 2),
        "design_match_score" integer,
        "functional_match_score" integer,
        "overall_match_score" integer,
        "estimated_delivery_days" integer,
        "shipping_cost" numeric(10, 2),
        "return_policy" text,
        "created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "marketplace_messages" (
        "id" serial PRIMARY KEY NOT NULL,
        "inquiry_id" integer NOT NULL,
        "sender_id" varchar NOT NULL,
        "message" text NOT NULL,
        "created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "marketplace_transactions" (
        "id" serial PRIMARY KEY NOT NULL,
        "listing_id" integer NOT NULL,
        "inquiry_id" integer NOT NULL,
        "buyer_id" varchar NOT NULL,
        "seller_id" varchar NOT NULL,
        "agreed_price" numeric(10, 2) NOT NULL,
        "delivery_method" varchar(50) NOT NULL,
        "delivery_cost" numeric(10, 2),
        "total_amount" numeric(10, 2) NOT NULL,
        "stripe_payment_intent_id" varchar,
        "status" varchar(50) DEFAULT 'pending' NOT NULL,
        "delivery_date" timestamp,
        "completed_at" timestamp,
        "created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "design_analyses" (
        "id" serial PRIMARY KEY NOT NULL,
        "order_id" uuid NOT NULL,
        "original_description" text NOT NULL,
        "image_urls" text[],
        "design_complexity" varchar,
        "material_requirements" jsonb,
        "estimated_dimensions" jsonb,
        "construction_steps" jsonb,
        "hub_feasible" boolean DEFAULT false,
        "hub_limitations" text[],
        "hub_redesign_suggestions" text,
        "hub_estimated_cost" numeric(10, 2),
        "hub_estimated_days" integer,
        "online_matches" jsonb,
        "created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "tradeoff_analyses" (
        "id" serial PRIMARY KEY NOT NULL,
        "order_id" uuid NOT NULL,
        "builder_estimated_cost" numeric(10, 2),
        "builder_estimated_days" integer,
        "builder_queue_position" integer,
        "builder_local_support_score" integer,
        "builder_design_fit_score" integer,
        "hub_estimated_cost" numeric(10, 2),
        "hub_estimated_days" integer,
        "hub_design_fit_score" integer,
        "hub_available" boolean DEFAULT false,
        "alternative_estimated_cost" numeric(10, 2),
        "alternative_estimated_days" integer,
        "alternative_design_fit_score" integer,
        "alternative_source" varchar,
        "recommended_option" varchar,
        "recommendation_reason" text,
        "created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "marketplace_listings" (
        "id" serial PRIMARY KEY NOT NULL,
        "seller_id" varchar NOT NULL,
        "builder_id" integer,
        "order_id" uuid,
        "title" varchar(200) NOT NULL,
        "description" text NOT NULL,
        "category" varchar(100) NOT NULL,
        "original_price" numeric(10, 2),
        "asking_price" numeric(10, 2) NOT NULL,
        "estimated_value" numeric(10, 2),
        "condition" varchar(50) NOT NULL,
        "dimensions" text,
        "materials" text,
        "zip_code" varchar(10) NOT NULL,
        "delivery_method" varchar(50) NOT NULL,
        "delivery_cost" numeric(10, 2),
        "delivery_radius" integer,
        "images" text[],
        "status" varchar(50) DEFAULT 'active' NOT NULL,
        "views" integer DEFAULT 0,
        "created_at" timestamp DEFAULT now(),
        "updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "marketplace_inquiries" (
        "id" serial PRIMARY KEY NOT NULL,
        "listing_id" integer NOT NULL,
        "buyer_id" varchar NOT NULL,
        "seller_id" varchar NOT NULL,
        "offered_price" numeric(10, 2),
        "message" text,
        "status" varchar(50) DEFAULT 'pending' NOT NULL,
        "created_at" timestamp DEFAULT now(),
        "updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "points_configuration" (
        "id" serial PRIMARY KEY NOT NULL,
        "config_key" varchar NOT NULL,
        "config_value" numeric(10, 4) NOT NULL,
        "description" text,
        "category" varchar NOT NULL,
        "is_active" boolean DEFAULT true,
        "valid_from" timestamp DEFAULT now(),
        "valid_until" timestamp,
        "created_by" varchar,
        "created_at" timestamp DEFAULT now(),
        "updated_at" timestamp DEFAULT now(),
        CONSTRAINT "points_configuration_config_key_key" UNIQUE("config_key")
);
--> statement-breakpoint
CREATE TABLE "builder_id_verification" (
        "id" serial PRIMARY KEY NOT NULL,
        "builder_id" integer NOT NULL,
        "document_type" varchar NOT NULL,
        "document_number" varchar NOT NULL,
        "document_image_url" varchar,
        "full_name" varchar NOT NULL,
        "date_of_birth" varchar,
        "address" text,
        "business_legal_name" varchar,
        "tax_id" varchar,
        "verification_status" varchar DEFAULT 'pending' NOT NULL,
        "verified_at" timestamp,
        "verified_by" varchar,
        "expires_at" timestamp,
        "rejection_reason" text,
        "metadata" jsonb,
        "created_at" timestamp DEFAULT now(),
        "updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "builder_points_summary" (
        "id" serial PRIMARY KEY NOT NULL,
        "builder_id" integer NOT NULL,
        "total_points" numeric(12, 2) DEFAULT '0',
        "available_points" numeric(12, 2) DEFAULT '0',
        "lifetime_points" numeric(12, 2) DEFAULT '0',
        "pieces_built" integer DEFAULT 0,
        "revenue_generated" numeric(12, 2) DEFAULT '0',
        "active_months" integer DEFAULT 0,
        "current_tier" varchar DEFAULT 'Bronze',
        "tier_points" numeric(12, 2) DEFAULT '0',
        "voting_power" numeric(12, 2) DEFAULT '0',
        "last_calculated_at" timestamp DEFAULT now(),
        "created_at" timestamp DEFAULT now(),
        "updated_at" timestamp DEFAULT now(),
        CONSTRAINT "builder_points_summary_builder_id_key" UNIQUE("builder_id")
);
--> statement-breakpoint
CREATE TABLE "points_transactions" (
        "id" serial PRIMARY KEY NOT NULL,
        "builder_id" integer NOT NULL,
        "point_type" varchar NOT NULL,
        "points" numeric(10, 2) NOT NULL,
        "description" text,
        "status" varchar DEFAULT 'pending' NOT NULL,
        "reference_id" varchar,
        "reference_table" varchar,
        "created_at" timestamp DEFAULT now(),
        "reviewed_by" varchar,
        "reviewed_at" timestamp,
        "review_notes" text
);
--> statement-breakpoint
CREATE TABLE "points_redemptions" (
        "id" serial PRIMARY KEY NOT NULL,
        "builder_id" integer NOT NULL,
        "reward_id" integer NOT NULL,
        "points_spent" numeric(10, 2) NOT NULL,
        "status" varchar DEFAULT 'pending' NOT NULL,
        "shipping_address" text,
        "notes" text,
        "created_at" timestamp DEFAULT now(),
        "processed_at" timestamp,
        "tracking_number" varchar
);
--> statement-breakpoint
CREATE TABLE "points_rewards" (
        "id" serial PRIMARY KEY NOT NULL,
        "title" varchar NOT NULL,
        "description" text,
        "category" varchar NOT NULL,
        "points_cost" numeric(10, 2) NOT NULL,
        "cash_value" numeric(10, 2),
        "reward_type" varchar NOT NULL,
        "image_url" varchar,
        "available_quantity" integer,
        "max_redemptions_per_builder" integer DEFAULT 1,
        "tier_requirement" varchar,
        "is_active" boolean DEFAULT true,
        "is_special_event" boolean DEFAULT false,
        "event_start_date" timestamp,
        "event_end_date" timestamp,
        "redemption_instructions" text,
        "metadata" jsonb,
        "created_by" varchar,
        "created_at" timestamp DEFAULT now(),
        "updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "builder_vesting_assignments" (
        "id" serial PRIMARY KEY NOT NULL,
        "builder_id" integer NOT NULL,
        "vesting_schedule_id" integer NOT NULL,
        "start_date" timestamp NOT NULL,
        "total_points_allocated" numeric(10, 2) NOT NULL,
        "vested_points" numeric(10, 2) DEFAULT '0',
        "unvested_points" numeric(10, 2) DEFAULT '0',
        "last_vesting_calculation" timestamp,
        "is_active" boolean DEFAULT true,
        "created_at" timestamp DEFAULT now(),
        "updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "vesting_schedules" (
        "id" serial PRIMARY KEY NOT NULL,
        "schedule_name" varchar NOT NULL,
        "vesting_type" varchar NOT NULL,
        "cliff_period_months" integer DEFAULT 0,
        "total_vesting_months" integer NOT NULL,
        "vesting_percentage" numeric(5, 2) DEFAULT '100.00' NOT NULL,
        "milestone_criteria" jsonb,
        "is_active" boolean DEFAULT true,
        "created_at" timestamp DEFAULT now(),
        "updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "builder_notifications" (
        "id" serial PRIMARY KEY NOT NULL,
        "builder_id" integer,
        "type" varchar(50) NOT NULL,
        "title" varchar(255) NOT NULL,
        "message" text NOT NULL,
        "data" jsonb DEFAULT '{}'::jsonb,
        "read" boolean DEFAULT false,
        "action_required" boolean DEFAULT false,
        "priority" varchar(20) DEFAULT 'medium',
        "expires_at" timestamp,
        "created_at" timestamp DEFAULT now(),
        "updated_at" timestamp DEFAULT now(),
        "notified_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "admin_accounts" (
        "id" serial PRIMARY KEY NOT NULL,
        "email" varchar(255) NOT NULL,
        "password_hash" varchar(255) NOT NULL,
        "name" varchar(100) NOT NULL,
        "role" varchar(50) DEFAULT 'admin' NOT NULL,
        "is_active" boolean DEFAULT true NOT NULL,
        "last_login_at" timestamp,
        "created_by" integer,
        "created_at" timestamp DEFAULT CURRENT_TIMESTAMP,
        "updated_at" timestamp DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "admin_accounts_email_key" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "admin_sessions" (
        "id" varchar(128) PRIMARY KEY NOT NULL,
        "admin_id" integer NOT NULL,
        "data" jsonb,
        "expires_at" timestamp NOT NULL,
        "created_at" timestamp DEFAULT CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE "feature_flags" (
        "id" serial PRIMARY KEY NOT NULL,
        "key" varchar(100) NOT NULL,
        "name" varchar(200) NOT NULL,
        "description" text,
        "enabled" boolean DEFAULT false NOT NULL,
        "config_data" jsonb,
        "created_by" integer,
        "updated_by" integer,
        "created_at" timestamp DEFAULT CURRENT_TIMESTAMP,
        "updated_at" timestamp DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "feature_flags_key_key" UNIQUE("key")
);
--> statement-breakpoint
CREATE TABLE "admin_activity_log" (
        "id" serial PRIMARY KEY NOT NULL,
        "admin_id" integer NOT NULL,
        "action" varchar(100) NOT NULL,
        "target_type" varchar(50),
        "target_id" varchar(50),
        "details" jsonb,
        "ip_address" varchar(45),
        "user_agent" text,
        "created_at" timestamp DEFAULT CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE "admin_tasks" (
        "id" serial PRIMARY KEY NOT NULL,
        "task_type" varchar NOT NULL,
        "title" varchar NOT NULL,
        "description" text NOT NULL,
        "priority" varchar DEFAULT 'medium',
        "status" varchar DEFAULT 'pending',
        "user_id" varchar,
        "builder_id" integer,
        "order_id" varchar,
        "assigned_to" integer,
        "created_by" integer,
        "completed_by" integer,
        "due_date" date,
        "completed_at" timestamp,
        "notes" text,
        "metadata" jsonb,
        "created_at" timestamp DEFAULT now(),
        "updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "site_usage_log" (
        "id" serial PRIMARY KEY NOT NULL,
        "event_type" varchar NOT NULL,
        "user_id" varchar,
        "builder_id" integer,
        "order_id" varchar,
        "session_id" varchar,
        "metadata" jsonb,
        "ip_address" varchar,
        "user_agent" text,
        "created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "usage_analytics" (
        "id" serial PRIMARY KEY NOT NULL,
        "date" varchar NOT NULL,
        "period" varchar DEFAULT 'daily',
        "new_user_registrations" integer DEFAULT 0,
        "new_builder_registrations" integer DEFAULT 0,
        "active_users" integer DEFAULT 0,
        "active_builders" integer DEFAULT 0,
        "orders_created" integer DEFAULT 0,
        "orders_completed" integer DEFAULT 0,
        "orders_cancelled" integer DEFAULT 0,
        "total_order_value" numeric(10, 2) DEFAULT '0.00',
        "builders_verified" integer DEFAULT 0,
        "builder_applications" integer DEFAULT 0,
        "marketplace_listings" integer DEFAULT 0,
        "marketplace_sales" integer DEFAULT 0,
        "marketplace_sales_value" numeric(10, 2) DEFAULT '0.00',
        "page_views" integer DEFAULT 0,
        "unique_visitors" integer DEFAULT 0,
        "created_at" timestamp DEFAULT now(),
        "updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "builders" (
        "id" serial PRIMARY KEY NOT NULL,
        "user_id" varchar NOT NULL,
        "business_name" varchar,
        "bio" text,
        "specialties" text[],
        "location" varchar NOT NULL,
        "zip_code" varchar NOT NULL,
        "latitude" numeric(10, 8),
        "longitude" numeric(11, 8),
        "hourly_rate" numeric(10, 2),
        "rating" numeric(3, 2) DEFAULT '0',
        "review_count" integer DEFAULT 0,
        "is_active" boolean DEFAULT true,
        "created_at" timestamp DEFAULT now(),
        "updated_at" timestamp DEFAULT now(),
        "maturity" varchar DEFAULT 'Professional' NOT NULL,
        "verified" boolean DEFAULT false,
        "instagram_url" varchar,
        "status" varchar DEFAULT 'identified' NOT NULL,
        "claimed_at" timestamp,
        "founded_year" integer,
        "claimed_by" varchar,
        "business_phone" varchar,
        "business_address" varchar,
        "website_url" varchar,
        "additional_info" text,
        "admin_notes" text,
        "tiktok_url" varchar,
        "is_disabled" boolean DEFAULT false,
        "disabled_reason" text,
        "disabled_at" timestamp,
        "disabled_by" integer
);
--> statement-breakpoint
ALTER TABLE "messages" ADD CONSTRAINT "messages_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "messages" ADD CONSTRAINT "messages_sender_id_users_id_fk" FOREIGN KEY ("sender_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "messages" ADD CONSTRAINT "messages_receiver_id_users_id_fk" FOREIGN KEY ("receiver_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_updates" ADD CONSTRAINT "order_updates_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_updates" ADD CONSTRAINT "order_updates_sender_id_users_id_fk" FOREIGN KEY ("sender_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "furniture_ratings" ADD CONSTRAINT "furniture_ratings_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_buyer_id_users_id_fk" FOREIGN KEY ("buyer_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_builder_id_builders_id_fk" FOREIGN KEY ("builder_id") REFERENCES "public"."builders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "portfolio_items" ADD CONSTRAINT "portfolio_items_builder_id_builders_id_fk" FOREIGN KEY ("builder_id") REFERENCES "public"."builders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_builder_id_builders_id_fk" FOREIGN KEY ("builder_id") REFERENCES "public"."builders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_buyer_id_users_id_fk" FOREIGN KEY ("buyer_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "builder_applications" ADD CONSTRAINT "builder_applications_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "builder_applications" ADD CONSTRAINT "builder_applications_builder_id_builders_id_fk" FOREIGN KEY ("builder_id") REFERENCES "public"."builders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "builder_applications" ADD CONSTRAINT "builder_applications_reviewed_by_users_id_fk" FOREIGN KEY ("reviewed_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "builder_queues" ADD CONSTRAINT "builder_queues_builder_id_builders_id_fk" FOREIGN KEY ("builder_id") REFERENCES "public"."builders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "builder_queues" ADD CONSTRAINT "builder_queues_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "alternative_options" ADD CONSTRAINT "alternative_options_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "marketplace_messages" ADD CONSTRAINT "marketplace_messages_inquiry_id_marketplace_inquiries_id_fk" FOREIGN KEY ("inquiry_id") REFERENCES "public"."marketplace_inquiries"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "marketplace_messages" ADD CONSTRAINT "marketplace_messages_sender_id_users_id_fk" FOREIGN KEY ("sender_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "marketplace_transactions" ADD CONSTRAINT "marketplace_transactions_listing_id_marketplace_listings_id_fk" FOREIGN KEY ("listing_id") REFERENCES "public"."marketplace_listings"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "marketplace_transactions" ADD CONSTRAINT "marketplace_transactions_inquiry_id_marketplace_inquiries_id_fk" FOREIGN KEY ("inquiry_id") REFERENCES "public"."marketplace_inquiries"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "marketplace_transactions" ADD CONSTRAINT "marketplace_transactions_buyer_id_users_id_fk" FOREIGN KEY ("buyer_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "marketplace_transactions" ADD CONSTRAINT "marketplace_transactions_seller_id_users_id_fk" FOREIGN KEY ("seller_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "design_analyses" ADD CONSTRAINT "design_analyses_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tradeoff_analyses" ADD CONSTRAINT "tradeoff_analyses_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "marketplace_listings" ADD CONSTRAINT "marketplace_listings_seller_id_users_id_fk" FOREIGN KEY ("seller_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "marketplace_listings" ADD CONSTRAINT "marketplace_listings_builder_id_builders_id_fk" FOREIGN KEY ("builder_id") REFERENCES "public"."builders"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "marketplace_listings" ADD CONSTRAINT "marketplace_listings_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "marketplace_inquiries" ADD CONSTRAINT "marketplace_inquiries_listing_id_marketplace_listings_id_fk" FOREIGN KEY ("listing_id") REFERENCES "public"."marketplace_listings"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "marketplace_inquiries" ADD CONSTRAINT "marketplace_inquiries_buyer_id_users_id_fk" FOREIGN KEY ("buyer_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "marketplace_inquiries" ADD CONSTRAINT "marketplace_inquiries_seller_id_users_id_fk" FOREIGN KEY ("seller_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "builder_id_verification" ADD CONSTRAINT "builder_id_verification_builder_id_fkey" FOREIGN KEY ("builder_id") REFERENCES "public"."builders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "builder_points_summary" ADD CONSTRAINT "builder_points_summary_builder_id_fkey" FOREIGN KEY ("builder_id") REFERENCES "public"."builders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "points_transactions" ADD CONSTRAINT "points_transactions_builder_id_fkey" FOREIGN KEY ("builder_id") REFERENCES "public"."builders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "points_redemptions" ADD CONSTRAINT "points_redemptions_builder_id_fkey" FOREIGN KEY ("builder_id") REFERENCES "public"."builders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "points_redemptions" ADD CONSTRAINT "points_redemptions_reward_id_fkey" FOREIGN KEY ("reward_id") REFERENCES "public"."points_rewards"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "builder_vesting_assignments" ADD CONSTRAINT "builder_vesting_assignments_builder_id_fkey" FOREIGN KEY ("builder_id") REFERENCES "public"."builders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "builder_vesting_assignments" ADD CONSTRAINT "builder_vesting_assignments_vesting_schedule_id_fkey" FOREIGN KEY ("vesting_schedule_id") REFERENCES "public"."vesting_schedules"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "builder_notifications" ADD CONSTRAINT "builder_notifications_builder_id_fkey" FOREIGN KEY ("builder_id") REFERENCES "public"."builders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "admin_accounts" ADD CONSTRAINT "admin_accounts_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "public"."admin_accounts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "admin_sessions" ADD CONSTRAINT "admin_sessions_admin_id_fkey" FOREIGN KEY ("admin_id") REFERENCES "public"."admin_accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "feature_flags" ADD CONSTRAINT "feature_flags_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "public"."admin_accounts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "feature_flags" ADD CONSTRAINT "feature_flags_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "public"."admin_accounts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "admin_activity_log" ADD CONSTRAINT "admin_activity_log_admin_id_fkey" FOREIGN KEY ("admin_id") REFERENCES "public"."admin_accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "builders" ADD CONSTRAINT "builders_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "builders" ADD CONSTRAINT "builders_claimed_by_users_id_fk" FOREIGN KEY ("claimed_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "IDX_session_expire" ON "sessions" USING btree ("expire" timestamp_ops);
*/--> statement-breakpoint
ALTER TABLE "builders" ADD COLUMN IF NOT EXISTS "last_review_date" timestamp;--> statement-breakpoint
ALTER TABLE "builders" ADD COLUMN IF NOT EXISTS "last_review_comments" text;--> statement-breakpoint
ALTER TABLE "builders" ADD COLUMN IF NOT EXISTS "estimated_lead_time_weeks" integer;--> statement-breakpoint
ALTER TABLE "builders" ADD COLUMN IF NOT EXISTS "etsy_url" varchar(500);--> statement-breakpoint
ALTER TABLE "builders" ADD COLUMN IF NOT EXISTS "furniture_categories" text[];--> statement-breakpoint
ALTER TABLE "builders" ADD COLUMN IF NOT EXISTS "builder_capabilities" text[];
