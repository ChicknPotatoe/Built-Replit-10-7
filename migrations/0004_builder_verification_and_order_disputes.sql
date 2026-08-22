ALTER TABLE "builders"
  ADD COLUMN IF NOT EXISTS "verification_identity_status" varchar(30) NOT NULL DEFAULT 'not_provided',
  ADD COLUMN IF NOT EXISTS "verification_work_samples_status" varchar(30) NOT NULL DEFAULT 'not_provided',
  ADD COLUMN IF NOT EXISTS "verification_references_status" varchar(30) NOT NULL DEFAULT 'not_provided',
  ADD COLUMN IF NOT EXISTS "verification_insurance_status" varchar(30) NOT NULL DEFAULT 'not_provided',
  ADD COLUMN IF NOT EXISTS "verification_license_status" varchar(30) NOT NULL DEFAULT 'not_provided',
  ADD COLUMN IF NOT EXISTS "verification_insurance_label" varchar(255),
  ADD COLUMN IF NOT EXISTS "verification_license_label" varchar(255),
  ADD COLUMN IF NOT EXISTS "verification_reviewed_at" timestamp,
  ADD COLUMN IF NOT EXISTS "verification_reviewed_by" varchar(255);--> statement-breakpoint

CREATE TABLE IF NOT EXISTS "order_disputes" (
  "id" serial PRIMARY KEY NOT NULL,
  "order_id" uuid NOT NULL REFERENCES "orders"("id") ON DELETE cascade,
  "reporter_id" varchar(255) NOT NULL REFERENCES "users"("id") ON DELETE cascade,
  "reason" varchar(100) NOT NULL,
  "details" text NOT NULL,
  "status" varchar(30) NOT NULL DEFAULT 'open',
  "admin_notes" text,
  "reviewed_at" timestamp,
  "reviewed_by" varchar(255) REFERENCES "users"("id"),
  "created_at" timestamp NOT NULL DEFAULT now(),
  "updated_at" timestamp NOT NULL DEFAULT now()
);--> statement-breakpoint

CREATE INDEX IF NOT EXISTS "order_disputes_order_id_idx" ON "order_disputes" USING btree ("order_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "order_disputes_status_idx" ON "order_disputes" USING btree ("status");