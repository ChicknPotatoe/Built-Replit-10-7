# Built MVP — Replit Audit Prompt

**How to use this file:** paste the entire contents below the line into the Replit Agent chat in your Built project. It will audit the current codebase against the full V0 spec and report back exactly what exists, what's partial, and what's missing — in a format you can paste back to Claude to reconcile against the build tracker.

---

## PASTE EVERYTHING BELOW THIS LINE INTO REPLIT AGENT

I want you to **audit this codebase**, not build anything yet. Go through the current project — code, database schema, routes/pages, and UI — and check it against every requirement below. Do not make changes. Produce a gap report in the exact format specified in Section 5.

### 1. What Built is (scope guardrail — read first)

Built is a **vertical marketplace with an integrated transaction-and-lifecycle management platform** for custom furniture. Buyers commission independent builders; both sides run the whole job through the platform — quote → deposit → build-progress updates → delivery → final payment → review.

**Explicitly OUT of scope for this audit — do not flag these as missing, and do not propose building them:**
- CAD / CAM / 3D design tools
- Any "operating system" framing — this is a web app
- Connection to or routing orders into an internal factory/manufacturing operation
- Real production toolpaths, robotics, or manufacturing automation
- Real Stripe money movement (payments are intentionally mocked in V0 — see 3.4 below)
- AI-assisted quoting, image scraping/auto-portfolio-building, video generation
- Multi-currency / international localization
- Native mobile apps

If any of the above exist in the codebase, note it separately as **"unplanned scope"** rather than counting it toward completion.

### 2. Data model to check for

Check the database schema for these 8 entities and their fields. Report each as present/partial/missing, and flag if `Commission.parameters` is free text rather than structured JSON — that's a critical error.

1. **User** — id, role (buyer | builder | admin), name, email, password_hash, created_at
2. **BuilderProfile** — id, user_id, business_name, bio, location, specialties[], portfolio_images[], avg_rating, review_count
3. **Commission** — id, buyer_id, builder_id, title, description, category, **parameters (structured JSON: dimensions, wood_species, finish, options[], target_budget)**, status, quote_amount, deposit_amount, final_amount, currency, production_minutes, created_at, updated_at
4. **Quote** — id, commission_id, builder_id, amount, deposit_pct, lead_time_weeks, notes, status, created_at
5. **Milestone** — id, commission_id, title, note, photo_url, created_at
6. **Payment** — id, commission_id, type (deposit | final), amount, status (pending | paid | released), stripe_ref (nullable), created_at
7. **Message** — id, commission_id, sender_id, body, created_at
8. **Review** — id, commission_id, buyer_id, builder_id, rating, body, created_at

### 3. Feature checklist (check every item individually)

#### 3.1 Setup & Data (Foundation)
- [ ] App runs on Replit with a live preview URL
- [ ] Database persists data across restarts (not in-memory / not reset on redeploy)
- [ ] All 8 data-model tables exist with the fields listed in Section 2
- [ ] **CRITICAL:** Commission.parameters stored as structured JSON, not a free-text field
- [ ] **CRITICAL:** Project is connected to a GitHub repo

#### 3.2 Auth & Roles (Foundation)
- [ ] Sign up / log in works
- [ ] Three roles (buyer, builder, admin) exist and gate the correct screens
- [ ] **CRITICAL:** A user cannot view another user's commissions they aren't party to (check this by testing access control, not just UI hiding)

#### 3.3 Buyer Flow (Core Features)
- [ ] Browse + filter builders
- [ ] View builder profile with portfolio + rating
- [ ] **CRITICAL:** Submit a commission with discrete parameter inputs (separate dimension fields, species dropdown, finish dropdown, options checkboxes, budget field) — NOT one free-text box
- [ ] See "my commissions" list with correct status badges
- [ ] Approve/decline a quote
- [ ] "Pay" deposit + final (mocked) correctly advances commission status
- [ ] See the build-progress milestone timeline
- [ ] Confirm delivery
- [ ] Leave a review after completion

#### 3.4 Builder Flow (Core Features)
- [ ] Create/edit profile + portfolio
- [ ] See incoming commission requests
- [ ] Send a quote (amount, deposit %, lead time, notes)
- [ ] Post milestone updates with optional photo
- [ ] Mark ready-to-ship → delivered
- [ ] **CRITICAL:** Log production_minutes on a commission (a simple number field — this feeds the labor-hour baseline for the whole venture)
- [ ] See payout/release status

Payments note: confirm the Payment flow is mocked (a button sets status to `paid`/`released` and advances the commission) rather than wired to a real payment processor. Real Stripe integration is intentionally deferred — flag it as correctly-scoped if mocked, not as a gap.

#### 3.5 Lifecycle Integrity (The Core — this is the heart of the MVP)
- [ ] **CRITICAL:** Commission moves through this exact 9-status sequence, in valid order only:
  `draft → submitted → quoted → deposit_pending → in_progress → ready_to_ship → delivered → completed` (plus `cancelled`, reachable from any pre-in_progress state)
- [ ] **CRITICAL:** Invalid transitions are blocked at the code level (e.g., cannot mark ready-to-ship before deposit is paid) — check this is enforced server-side, not just hidden in the UI
- [ ] Every status change triggers an in-app notification to the buyer
- [ ] Messaging works both directions, scoped correctly to a single commission

#### 3.6 Admin & Dataset (The Core)
- [ ] Admin can see all users + commissions
- [ ] Admin can manually adjust a stuck order's status
- [ ] **CRITICAL:** Order-parameter dataset can be exported (CSV or JSON) including parameters + price + production_minutes for every commission

#### 3.7 End-to-End Validation (V0 Gate — the actual finish line)
- [ ] **GATE:** One full commission can run start-to-finish in the app with zero email/spreadsheet side-channel
- [ ] **GATE:** That commission's parameters + price + production_minutes are present in the dataset export

### 4. Tech/quality checks

- Is the source of truth in GitHub, or only in Replit's internal state?
- Are secrets/environment variables used for any credentials (not hardcoded)?
- Is there a `mockPayment()` function or equivalent clearly marked for later real-Stripe replacement?
- Is the UI responsive / usable on a phone-sized viewport?
- Any obvious broken flows, console errors, or dead-end screens?

### 5. Required output format

Produce your findings as a single report using this exact structure so it can be pasted elsewhere for review:

```
## Built MVP Audit — [date]

### Data Model
| Entity | Status | Notes |
|---|---|---|
| User | ✅/⚠️/❌ | ... |
| BuilderProfile | ✅/⚠️/❌ | ... |
| Commission | ✅/⚠️/❌ | ... |
(all 8 entities)

### Features
| # | Item | Status | Evidence (file/route/screen) | Gap to close |
|---|---|---|---|---|
| 3.1 | App runs on Replit with a live preview URL | ✅ | ... | — |
(every checklist item from 3.1–3.7, in order, one row each)

### Unplanned Scope
(anything found that's outside V0 scope per Section 1 — list separately, don't count toward completion)

### Prioritized Punch List
(every ❌ and ⚠️ item, ordered: Foundation gaps first, then Core Features, then Lifecycle Integrity, then Admin/Dataset, then the V0 Gate items last since they depend on everything else)

### Summary
X/Y items complete (Z%). Biggest risk to closing the V0 gate: [one sentence].
```

Use ✅ = fully present and working, ⚠️ = partially built or present but not verified working end-to-end, ❌ = not found. Be honest about ⚠️ vs ✅ — a screen that exists but doesn't actually update the database is ⚠️, not ✅.

---

**After Replit responds:** copy its full report and paste it into a Claude chat along with the Built MVP tracker artifact. Claude will reconcile the ✅/⚠️/❌ results against the tracker's checkboxes and help prioritize what to build next.
