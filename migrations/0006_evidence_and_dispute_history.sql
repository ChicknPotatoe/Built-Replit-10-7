CREATE TABLE IF NOT EXISTS "builder_verification_evidence" (
  "id" serial PRIMARY KEY NOT NULL,
  "builder_id" integer NOT NULL REFERENCES "builders"("id") ON DELETE CASCADE,
  "submitted_by" varchar(255) NOT NULL,
  "evidence_type" varchar(30) NOT NULL,
  "label" varchar(255),
  "file_url" varchar(1000),
  "status" varchar(30) NOT NULL DEFAULT 'in_review',
  "admin_notes" text,
  "reviewed_at" timestamp,
  "reviewed_by" varchar(255),
  "created_at" timestamp NOT NULL DEFAULT now(),
  "updated_at" timestamp NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "builder_verification_evidence_builder_idx"
  ON "builder_verification_evidence" ("builder_id");
CREATE INDEX IF NOT EXISTS "builder_verification_evidence_status_idx"
  ON "builder_verification_evidence" ("status");

CREATE TABLE IF NOT EXISTS "order_dispute_events" (
  "id" serial PRIMARY KEY NOT NULL,
  "dispute_id" integer NOT NULL REFERENCES "order_disputes"("id") ON DELETE CASCADE,
  "actor_type" varchar(30) NOT NULL,
  "actor_id" varchar(255),
  "event_type" varchar(50) NOT NULL,
  "note" text,
  "created_at" timestamp NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "order_dispute_events_dispute_idx"
  ON "order_dispute_events" ("dispute_id", "created_at");