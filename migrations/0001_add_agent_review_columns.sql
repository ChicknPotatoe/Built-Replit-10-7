ALTER TABLE "builders" ADD COLUMN IF NOT EXISTS "last_agent_review" timestamp;--> statement-breakpoint
ALTER TABLE "builders" ADD COLUMN IF NOT EXISTS "agent_notes" text;
