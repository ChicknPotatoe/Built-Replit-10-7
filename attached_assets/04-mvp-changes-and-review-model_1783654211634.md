# Built — Functional & Structural Changes (Claude MVP → back to Replit)

> Handoff doc. Captures every **functional and data-model decision** made in the Claude build so
> you can carry the useful parts back into the Replit app (React + TS + Drizzle + Postgres + Auth0).
> **Visual design is deliberately excluded** — discard it. This is about behavior, schema, and structure.
>
> Reference stack in the Claude build was intentionally minimal (JSON-file store, email/password
> auth) to run with zero credentials. None of that should come back; only the **product logic** below.

---

## 0. TL;DR of what changed vs. your original spec

| Area | Change | Keep? |
|---|---|---|
| **Reviews** | Replaced 5-star / numeric scores with a 3-question model (quality Y/N, timing Y/N, recommend Yes/Depends/No) | ✅ core decision |
| **Builder rating** | Removed stored `rating`/`review_count` stars; compute "trust" aggregates from reviews | ✅ |
| **Build Story** | One merged chronological timeline per commission (quotes → handshake → payments → milestones → messages → review) | ✅ concept |
| **Handshake** | New `handshake_at` timestamp stamped when a quote is accepted | ✅ |
| **Workshop feed** | Social feed of builder posts + likes + comments; milestones can publish to it | ✅ (maps to your `social_*` tables) |
| **Builder Journal** | Personal build-tracking entries not tied to an order; optionally publish to feed | ✅ new |
| **Milestones** | Added `stage` + `shared_post_id`; can cross-post to the feed | ✅ |
| **Commission** | Added `invited_builder_id`, `status_history[]`, `art_seed` | ◐ optional |
| **Maps** | Used Leaflet + CARTO tiles (no key) instead of Google Maps | ◐ your call |
| **"Builder" → "Maker"** | Copy change only | ◐ cosmetic |

---

## 1. THE REVIEW / TRUST MODEL  ⭐ (the main requested change)

**Problem being solved:** a public 5-star average is dated and unfair to builders — one late delivery
tanks an otherwise excellent maker, and stars flatten distinct dimensions into one number.

**New model — three questions, asked only after a commission reaches `completed`:**

1. **"Was the quality what you expected?"** → Yes / No
2. **"Did it arrive on the timeline you expected?"** → Yes / No
3. **"Would you recommend this maker?"** → Yes / Depends / No

Plus an optional free-text comment.

### 1a. Schema change — `reviews` table

Replace the numeric score columns with:

```sql
-- was: on_time_delivery_score, price_accuracy_score, design_accuracy_score,
--      communication_score, ai_quality_score  (all DECIMAL 0–5), would_recommend BOOLEAN
-- now:
quality     BOOLEAN      NOT NULL   -- quality as expected
timing      BOOLEAN      NOT NULL   -- delivered on the expected timeline
recommend   VARCHAR(10)  NOT NULL   -- 'yes' | 'depends' | 'no'
body        TEXT                    -- optional comment
-- keep: id, commission_id (FK, UNIQUE — one review per commission), builder_id, buyer_id, created_at
```

On the `builders` table, **drop stored `rating` and `review_count`** — do not denormalize. Aggregate
on read instead (below). Keep `completed_count` (incremented when a commission completes).

### 1b. Aggregation (compute, don't store)

For any builder, derive from their reviews:

```
reviewCount       = number of reviews
qualityYes        = count(quality == true)
timingYes         = count(timing == true)
recommendYes      = count(recommend == 'yes')
recommendDepends  = count(recommend == 'depends')
qualityPct        = round(qualityYes / reviewCount * 100)   // null if no reviews
timingPct         = round(timingYes / reviewCount * 100)
recommendPct      = round(recommendYes / reviewCount * 100)
```

Builder list **sort** = `recommendPct DESC, completedCount DESC` (was: rating DESC).

### 1c. Display rules (no stars, ever)

- **Compact (cards, quote, sidebar):** `Recommended by {recommendYes} of {reviewCount} · On time {timingPct}%`.
  If `reviewCount == 0` → a neutral **"New to Built"** pill (never "0 stars" / "no rating").
- **Full (builder profile):** three rows showing raw counts, e.g.
  `Quality as expected — 11 of 12`, `Delivered on time — 10 of 12`, `Would recommend — 12 of 12`,
  plus a line "N clients said 'it depends' — read why below."
- **Per review:** a `Recommends` / `It depends` / `Would not recommend` pill + two check/x marks
  for quality and on-time + the comment. Show raw counts, never an average.

### 1d. API

```
POST /api/commissions/:id/review
  body: { quality: bool, timing: bool, recommend: 'yes'|'depends'|'no', body?: string }
  guards: caller is the buyer; status == 'completed'; no existing review for this commission
  400 if quality/timing not boolean or recommend not in enum
```

---

## 2. DATA MODEL CHANGES (vs. your Drizzle schema in `03-database-schema.md`)

Entity names below match your existing tables where possible.

### `commissions` / `orders`
Add:
- `invited_builder_id` (nullable FK → builders) — buyer can request a *specific* builder from their
  profile ("Commission {name}"); that builder is flagged/sorted first in their request queue, but the
  commission is still open for other builders to quote unless accepted.
- `handshake_at` (timestamp, nullable) — set when a quote is accepted; the "partnership begins" moment.
- `status_history` (jsonb array of `{status, at, adminOverride?}`) — drives the timeline + admin audit.
- `art_seed` (varchar) — seed for the placeholder piece illustration (drop if you use real photos).

Unchanged and still required: structured `parameters` JSONB, `production_minutes`, `quoted_price`,
`final_price`, the 9-state `status`.

### `builders`
- **Remove** `rating`, `review_count` (now computed — see §1b).
- **Keep** `lat`, `lng` (used by the maps), `completed_count`, `specialties[]`, `bio`, `location`, `founded`.

### `milestones`
Add:
- `stage` (varchar) — one of `rough lumber | milling | joinery | shaping | finish | assembly`.
- `shared_post_id` (nullable FK → posts) — set if the milestone was cross-posted to the Workshop feed.

### `reviews`
See §1a (the important one).

### Social — maps onto your existing `social_shares` / `social_votes` / `social_comments`
The Claude build used simpler names; reconcile as:
- `posts` ⇄ `social_shares` — `{ id, builder_id, title, stage, body, category, art_seed,
  commission_id (nullable), journal_id (nullable), created_at }`. A post originates from **either** a
  milestone (`commission_id` set) **or** a journal entry (`journal_id` set) **or** standalone.
- `post_likes` ⇄ `social_votes` — `{ id, post_id, user_id }`, unique per (post, user), toggle.
- `post_comments` ⇄ `social_comments` — `{ id, post_id, user_id, body, created_at }`.

### NEW — `journal` (builder personal tracking; the "secondary SaaS" use case)
```
id, builder_id (FK), title, category, stage, note, art_seed, created_at, updated_at
```
Builders log what they're making — **commission or not** — advance its `stage`, and optionally
publish an entry to the Workshop feed (creates a `posts` row with `journal_id` set).

### NEW — `notifications` (buyer + builder unified)
`{ id, user_id, title, body, link, read, created_at }`. Every lifecycle transition, quote, message,
milestone, and review writes one. (Your spec split these into `buyer_notifications` /
`builder_notifications`; a single table keyed by `user_id` was simpler and covers both.)

---

## 3. NEW STRUCTURAL CONCEPTS

### 3a. The Build Story (per-commission timeline)
Not a new table — a **derived, merged, chronologically-sorted** view of existing rows for one
commission: `created → quotes[] → handshake → payments(paid) → milestones[] → messages[] →
status changes (ready/delivered/cancelled) → review`. Both buyer and builder read and write the same
thread (messages, milestones). This replaced the separate "status panel + message thread + milestone
feed" from the original screens with a single narrative. **Recommend keeping** — it's the trust core.

### 3b. Workshop feed
A public feed (`GET /api/feed`) of `posts`, newest first, with like + comment. Two publish paths:
1. Builder posts a **milestone** on an active build with "share to feed" on → creates a post.
2. Builder writes/updates a **journal** entry with "share to feed" on → creates a post.
Commissioned posts show a "the buyer is following along" marker.

### 3c. Handshake moment
When a buyer accepts a quote: set `builder_id`, `quoted_price`, `handshake_at`; auto-decline the
other open quotes; create the two `payments` (deposit + final, split by the quote's `deposit_pct`);
notify the builder. Surfaced prominently in the Build Story as the partnership start.

---

## 4. LIFECYCLE STATE MACHINE (as implemented — matches your §3 spec, server-enforced)

```
submitted → quoted → deposit_pending → in_progress → ready_to_ship → delivered → completed
   └────────────── cancelled (from any state before in_progress) ──────────────┘
```

`VALID_TRANSITIONS` map (reject anything else with HTTP 409):
```js
submitted:       [quoted, cancelled]
quoted:          [deposit_pending, submitted, cancelled]   // submitted = all quotes declined
deposit_pending: [in_progress, cancelled]
in_progress:     [ready_to_ship]
ready_to_ship:   [delivered]
delivered:       [completed]
completed:       []
cancelled:       []
```

Clients **never** set `status` directly — they call named action endpoints, each of which guards the
transition and the caller's role:

```
POST /api/commissions/:id/quotes           builder → submitted|quoted → quoted
POST /api/quotes/:id/accept                buyer   → quoted → deposit_pending  (+ handshake, payments)
POST /api/quotes/:id/decline               buyer   (→ submitted if no open quotes remain)
POST /api/commissions/:id/pay/deposit      buyer   → deposit_pending → in_progress   (mock payment)
POST /api/commissions/:id/milestones       builder (only while in_progress; optional shareToFeed)
POST /api/commissions/:id/mark-ready       builder → in_progress → ready_to_ship
POST /api/commissions/:id/confirm-delivery buyer   → ready_to_ship → delivered
POST /api/commissions/:id/pay/final        buyer   → delivered → completed   (mock; sets final_price, completed_count++)
POST /api/commissions/:id/cancel           buyer/admin → cancelled
PATCH /api/commissions/:id/production-minutes  builder logs build time (dataset field)
POST /api/commissions/:id/messages         buyer or assigned builder
POST /api/commissions/:id/review           buyer, after completed (see §1d)
```

**Payments (mocked, structured for Stripe):** `mockPayment()` flips a Payment to `paid`/`released`,
writes a `stripe_ref` placeholder, and advances the commission. Deposit pay → `in_progress`; final
pay → `completed`. Keep the named function + `stripe_ref` column so real Stripe drops in unchanged.

**Admin:** `PUT /api/admin/commissions/:id/status` overrides status *without* the transition guard
(audit-logged in `status_history` with `adminOverride: true`). `GET /api/admin/export?format=csv|json`
exports every commission's `parameters` fields + `quoted_price` + `final_price` + `production_minutes`
— the dataset gate from your §6/§7. This still works exactly as specified.

---

## 5. ACCESS CONTROL (verified behaviors to reproduce)

- A commission is visible only to its buyer, its assigned builder, any builder while it's still
  `submitted` (so they can quote), or an admin. A stranger hitting `GET /api/commissions/:id` gets
  **403**, not hidden UI.
- Only the buyer can accept/decline quotes, pay, confirm delivery, cancel, review.
- Only the assigned builder can post milestones, mark ready, log production minutes.
- Milestones only postable while `in_progress`; reviews only after `completed`; one review per commission.

---

## 6. MAPS / LOCATION

The Claude build used **Leaflet + CARTO "Positron" raster tiles** (`https://{s}.basemaps.cartocdn.com/
light_all/{z}/{x}/{y}{r}.png`) because it needs **no API key** — muted, minimal, no billing setup.
Your original spec uses Google Maps JS API (`libraries:['places']`). Either works; the only data
requirement is `lat`/`lng` on builders (and on marketplace listings if you map those too). Discovery
shows all builders as markers + a filterable list; each profile shows a single-location mini-map.
If you stay on Google Maps, keep the `Wrapper libraries={['places']}` caveat from your `02` doc.

---

## 7. WHAT TO KEEP vs. DISCARD

**Keep (functional):** the review/trust model (§1), Build Story timeline (§3a), Workshop feed +
Journal (§3b, §2), handshake + auto-decline + payment-creation on accept (§3c/§4), the
server-enforced state machine and access rules (§4/§5), the dataset export.

**Discard:** the entire visual layer — palette, typography, icon set, card styling, Leaflet vs Google
choice if you prefer Google. None of it is load-bearing.

**Note on auth:** the Claude build used email/password + cookie sessions to avoid external creds.
Go back to **Auth0** per your `02` doc. The only thing to preserve is the role model
(buyer / builder / admin) and the "builder = a row in `builders` for this user" check.

---

## 8. FILE POINTERS (in the Claude build, if you want to lift logic verbatim)

```
server/routes.js   VALID_TRANSITIONS, all endpoints, mockPayment(), review handler, export
server/db.js       trustFor() aggregation, builderCard() shape
server/seed.js     realistic demo data incl. a 'depends' review and lat/lng
```
The review logic, trust aggregation, and state machine are plain JS and port directly to your
TS/Drizzle storage layer.
