CREATE TABLE IF NOT EXISTS "order_payment_checkpoints" (
  "id" serial PRIMARY KEY NOT NULL,
  "order_id" uuid NOT NULL REFERENCES "orders"("id") ON DELETE cascade,
  "quote_id" integer NOT NULL REFERENCES "quotes"("id") ON DELETE cascade,
  "checkpoint_key" varchar(30) NOT NULL,
  "amount_cents" integer NOT NULL,
  "currency" varchar(3) NOT NULL DEFAULT 'usd',
  "status" varchar(30) NOT NULL DEFAULT 'pending',
  "stripe_payment_intent_id" varchar(255) UNIQUE,
  "paid_at" timestamp,
  "created_at" timestamp NOT NULL DEFAULT now(),
  "updated_at" timestamp NOT NULL DEFAULT now(),
  CONSTRAINT "order_payment_checkpoints_order_key_unique" UNIQUE("order_id", "checkpoint_key")
);--> statement-breakpoint

CREATE INDEX IF NOT EXISTS "order_payment_checkpoints_order_id_idx" ON "order_payment_checkpoints" USING btree ("order_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "order_payment_checkpoints_payment_intent_idx" ON "order_payment_checkpoints" USING btree ("stripe_payment_intent_id");