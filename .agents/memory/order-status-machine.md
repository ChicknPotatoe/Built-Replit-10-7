---
name: Order status machine
description: 9-state lifecycle with server-side transition guard; legacy statuses handled as aliases
---

# Order Status Machine

**Rule:** All order status transitions must go through named lifecycle API endpoints, never direct `PUT /api/orders/:id` with a status field (that path also validates, but lifecycle endpoints are the correct path).

**The 9 states:**
```
draft → submitted → quoted → deposit_pending → in_progress → ready_to_ship → delivered → completed
                                                                                 + cancelled (from any pre-in_progress state)
```

**Legacy alias handling:** Old DB rows have `status = 'pending'` or `status = 'accepted'`. These are treated as aliases in VALID_TRANSITIONS:
- `pending` → same transitions as `submitted`
- `accepted` → same transitions as `deposit_pending`

**Why:** Guards against buyers or builders jumping to invalid states (e.g. marking complete without delivery confirmation). The `VALID_TRANSITIONS` object lives in routes.ts right before the order routes block. `isValidTransition()` helper returns boolean.

**How to apply:**
- Add new transitions to VALID_TRANSITIONS if lifecycle expands
- `notifyBuyer()` helper creates buyer_notification on every transition; takes `buyerId: string` (VARCHAR)
- Lifecycle endpoints: `accept-quote`, `decline-quote`, `start-build`, `mark-ready`, `confirm-delivery`, `complete`
- Admin can bypass via `PUT /api/admin/orders/:id/status` (no transition guard)
