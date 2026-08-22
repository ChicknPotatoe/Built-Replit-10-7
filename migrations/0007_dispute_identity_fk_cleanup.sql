-- 0004 originally attempted to reference users.id from varchar Auth0 subjects.
-- Drop those incompatible FKs on databases where that migration was applied.
ALTER TABLE "order_disputes"
  DROP CONSTRAINT IF EXISTS "order_disputes_reporter_id_fkey",
  DROP CONSTRAINT IF EXISTS "order_disputes_reviewed_by_fkey";