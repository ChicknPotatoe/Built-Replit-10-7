---
name: Trust review model
description: The new 3-question review system replacing numeric star ratings throughout the platform.
---

## Rule
Reviews use three binary/ternary questions — no numeric scores or star ratings anywhere.

- `quality BOOLEAN` — "Was the craftsmanship what you expected?"
- `timing BOOLEAN` — "Did it arrive on the expected timeline?"
- `recommend VARCHAR(10)` — "Would you recommend?" → values: `yes` | `depends` | `no`
- `body TEXT` — optional free-text comment

## Why
Numeric scores (1-5) are gameable and don't translate well to craft work. Binary questions are more honest signal. Buyers know exactly what to answer.

## How to apply
- POST `/api/orders/:id/review` accepts `{ quality: bool, timing: bool, recommend: string, body?: string }`
- GET `/api/builders/:id/reviews` returns trust aggregation with buyer join
- `storage.getReviews(builderId)` returns reviews with buyer joined
- `storage.getOrderReview(orderId)` returns existing review or null (prevents duplicates)
- Builder profile: trust pills show `qualityPct%`, `timingPct%`, `recPct%` — computed from reviews array client-side
- The old numeric columns still exist in the DB but are not in Drizzle schema and not written to
