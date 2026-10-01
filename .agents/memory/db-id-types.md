---
name: DB id types mismatch
description: users.id is VARCHAR in DB but serial in Drizzle schema; req.userId is a string
---

# DB ID Types — Critical Mismatch

**Rule:** Always treat `users.id` as `VARCHAR` in raw SQL and FK definitions. `req.userId` (set in `auth0Auth.ts` as `req.userId = user.id`) is a **string**, not an integer.

**Why:** The database was originally created with `users.id` as VARCHAR (Auth0 sub). The Drizzle schema later redefined it as `serial("id").primaryKey()` (integer), but the migration was never applied to change the actual column type. The two are permanently out of sync.

**How to apply:**
- When creating tables with FK to users, use `VARCHAR(255)` not `INTEGER`
- When querying buyer_notifications or any users FK in raw SQL, use string comparison
- `orders.buyer_id` is also VARCHAR (matching users.id)
- `builders.id` IS an integer (serial) — builder FKs are correct as INTEGER
- `req.userId` = `user.id` = VARCHAR string (do not cast to number)
- Storage methods that filter by userId should accept `string`, not `number`
- The `as any` cast is used in Drizzle ORM calls to suppress type errors from this mismatch

The mismatch also affects result decoding, not just query parameters: a Drizzle integer decoder converts an Auth0 subject read from a VARCHAR column into `NaN`.

**Why:** Passing the complete string in a query still produced corrupted buyer IDs in returned order objects, breaking ownership checks after an otherwise successful insert.

**How to apply:** Until the model and database are deliberately reconciled, use raw parameterized reads/returns for affected identity columns. An `as any` cast only changes TypeScript checks; it does not change runtime decoders.
