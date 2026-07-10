---
name: Build Story timeline
description: order-tracking.tsx architecture — unified chronological feed replacing separate panels.
---

## Rule
`order-tracking.tsx` is a single scrolling Build Story timeline, not tabbed panels. Events are merged and sorted by timestamp.

## Event types
1. `order_created` — always first, shows description
2. `quote` — each quote from builder (pending shows Accept/Decline actions inline)
3. `handshake` — rendered when order has `handshakeAt` set (quote accepted moment)
4. `milestone` — shows stage badge (rough_lumber/milling/joinery/shaping/finish/assembly) + photo
5. `status` — in_progress, ready_to_ship, delivered, completed (with buyer action buttons inline)
6. Review form renders as final event when status=completed + no existing review

## DB columns added
- `orders.handshake_at TIMESTAMP` — stamped by accept-quote route, auto-declines other pending quotes
- `milestones.stage VARCHAR(50)` — optional build stage tag

## Builder profile URL
Route is `/builder/:id` (singular), NOT `/builders/:id`. Defined in App.tsx line 79.

## Why
Users wanted a cohesive narrative of the build, not fragmented tabs. The "handshake moment" (quote accepted) is a key emotional event that should be visible in the story.
