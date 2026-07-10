# Built In By For — Screens, Interactions & Feature Map

> Use this document to understand every screen in the app, what it does, and how screens connect.
> **Last updated: July 10, 2026** — reflects full current build including trust scores, security hardening, and onboarding.

---

## Platform Overview

Two-sided marketplace for custom furniture. Three primary user roles:
- **Buyer** — describes what they want, gets quotes, tracks production
- **Builder** — craftsperson who quotes jobs, builds, and posts progress
- **Admin** — platform operator who manages builders, orders, flags, and exports data

Auth is handled by Auth0. Unauthenticated users can browse but not order.

---

## Screen Inventory & Route Map

```
/                           Landing (public)
/dashboard                  Home / logged-in hub
/browse                     Browse Already Built (marketplace listings)
/browse-furniture           → redirects to /browse
/explore                    Explore tab switcher (Builders + Marketplace)
/builders                   Builder discovery map
/builder/:id                Individual builder profile

/create-order               Buyer: create a custom order
/orders                     Buyer: list of all their orders
/orders/:id                 Buyer: order tracking & lifecycle
/orders/:id/payments        Payment milestones (Stripe)

/builder-dashboard          Builder HQ (tabs: queue, new requests, my orders, tools)
/builder/business-tools     Builder analytics & financial dashboard
/builder/profitability      Builder profitability calculator
/builder/makerspaces        Builder makerspace management
/builder/past-work          Builder: import past work portfolio from social/photos
/builder-points             Builder rewards & points system (ID verification required)
/builder-equity             Builder equity / ownership dashboard

/marketplace/browse         Marketplace browse with map
/marketplace/list           Seller's listed items
/marketplace/create         Create new listing
/marketplace/list-item      Guided "list an item" flow

/become-builder             Builder signup/application
/claim-builder              Claim pre-populated builder profile
/claim-pending              Claim submitted confirmation

/portfolio                  Builder portfolio management
/profile                    User profile edit
/settings                   Account settings

/ai-search                  AI-powered builder & furniture search
/can-you-build-this         Visual/AI "can this be built?" analyzer
/design-plans               Builder: AI design plan generator with step tracking
/project-estimator          Cost & timeline estimator

/enhanced-communication     Demo: video call + voice message suite
/supplier                   Supplier dashboard

/admin                      Admin dashboard (tabs: overview, orders, builders, flags, analytics)
/admin/dashboard            → redirects to /admin
/admin/builders             Admin builder management
/admin/points               Admin points/rewards management
/admin/regression-testing   QA test suite runner

/auth                       Auth0 login / signup
/login                      → redirects to /auth
/test-login                 → redirects to /auth
/auth-setup                 → redirects to /auth
```

---

## Screen Details

### `/` — Landing Page
**Purpose:** Public first impression, converts visitors to sign-ups.
**Key elements:**
- Hero with video background, headline "Furniture Built for You"
- Three-step value prop: Design → Connect → Build
- "Get It Built" CTA → `/create-order`
- "Browse Already Built" CTA → `/browse`
- Builder grid preview with photos
- How It Works section (illustrated steps)
- FAQ accordion
- Footer with company info

---

### `/dashboard` — Home (Authenticated Hub)
**Purpose:** Post-login landing for both buyers and builders.
**Key elements:**
- **First-time buyer onboarding banner** (dismissed via localStorage `buyer-onboarding-dismissed`):
  - 3 steps: Find Builders → Request a Build → Track Progress
  - Dismissible with ✕; shown only when the user has no orders yet
- Airbnb-style dashboard with personalized greeting
- Quick action cards based on user type
- Recent orders summary / OrderTimeline
- "Your Built Pieces" section with estimated resale values
- Notification count badge (buyer notifications)

---

### `/browse` — Browse Already Built
**Purpose:** Marketplace of completed/available pieces.
**Key elements:**
- Grid + list view toggle
- Category filter, price range filter, location filter
- Each card: photo, title, price, seller name, location
- Click through to listing detail
- "Get Something Custom Built" CTA
- Canonical URL; `/browse-furniture` redirects here

---

### `/explore` — Explore (Tab Switcher)
**Purpose:** Unified entry point that combines Builders and Marketplace tabs.
**Tabs:** Builders | Marketplace
**Interaction:** Switching tabs updates the URL param and renders the appropriate subpage.
- Mobile bottom nav "Explore" item routes here
- Also active when on `/builders` or `/marketplace/*`

---

### `/builders` — Builder Discovery Map
**Purpose:** Find local builders geographically.
**Key elements:**
- Full-width Google Map with clustered builder pins
- Left panel: scrollable builder cards with ratings, specialties, location
- Filter bar: radius, specialty, price range, rating, availability
- Map pin click → popover with builder mini-card + "View Profile" link
- Builder card click → `/builder/:id`
- Data source: `GET /api/builders` (live DB, 325+ builders, max 20/page)
- Trust badges shown on builder cards (New Builder / Getting Started / Established / Trusted / Top Builder)
- Unauthenticated view: sensitive fields scrubbed (phone, address, admin notes)

---

### `/builder/:id` — Builder Profile
**Purpose:** Detailed builder page for buyers to evaluate and contact.
**Key elements:**
- Hero with profile photo, business name, location, rating stars
- Trust level badge (based on 100-point profile score)
- Portfolio photo grid (from `portfolio_items`)
- Specialties / skills badges
- Review feed with metric subscores (on-time, communication, design accuracy)
- "Request Custom Build" button → `/create-order?builderId=:id`
- Contact / message CTA (requires login)
- Makerspace association display
- Social links (Instagram, TikTok)

---

### `/create-order` — Create Custom Order ⭐ CORE BUYER FLOW
**Purpose:** Buyer specifies what they want built.
**Three tabs:**
1. **Describe** — main form:
   - Project title (text)
   - Category dropdown (dining table, coffee table, bed frame, shelving, desk, cabinet, other)
   - Description textarea
   - Dimensions section: Width (in), Height (in), Depth (in)
   - Wood species dropdown (walnut, white oak, maple, cherry, pine, reclaimed, other)
   - Finish dropdown (natural oil, matte lacquer, satin varnish, painted, stained, other)
   - Options checkboxes: drawer pulls, soft-close hinges, adjustable shelves, hidden storage, custom carving
   - Target budget (number input, dollars)
   - Photo upload (up to 5 images)
2. **AI Assist** — textarea to describe in plain language; AI generates structured spec
3. **Photo Upload** — upload reference/inspiration images with AI analysis

**Submit action:** `POST /api/orders` → creates order with `status: submitted`, `parameters` JSONB
**After submit:** Redirects to `/orders/:id`

---

### `/orders` — My Orders (Buyer List)
**Purpose:** Buyer sees all their orders at a glance.
**Key elements:**
- List of order cards: title, status badge, builder name (if assigned), created date, quoted price
- Status color coding
- Click → `/orders/:id`
- Empty state with "Start Your First Project" CTA

---

### `/orders/:id` — Order Tracking ⭐ CORE BUYER FLOW
**Purpose:** Buyer monitors their order from submission to delivery.

**7-step visual status timeline** (horizontal stepper):
```
Submitted → Quoted → Deposit Pending → In Progress → Ready to Ship → Delivered → Completed
```

**Status-specific content panels:**
- `submitted`: "Waiting for builder quotes" — shows order specs
- `quoted`: **Quote card** with amount, deposit %, lead time, notes → Accept / Decline buttons
- `deposit_pending`: Payment instructions (awaiting Stripe integration)
- `in_progress`: **Milestone feed** — builder-posted progress updates with photos
- `ready_to_ship`: **"Confirm Delivery" button** → `POST /api/orders/:id/confirm-delivery`
- `delivered`: **"Mark Complete" button** → `POST /api/orders/:id/complete`
- `completed`: Review prompt + summary

**Sidebar panels:**
- Order specs (dimensions, wood species, finish, options)
- Builder info card (if assigned)
- Message thread (live messages with builder)
- Buyer notifications list (unread badge)

---

### `/builder-dashboard` — Builder HQ ⭐ CORE BUILDER FLOW
**Purpose:** Builder's primary workspace.
**Key elements at top:**
- **Trust Score widget** (BuilderTrustScore component) — 100-point profile completeness score
- **First-time builder onboarding checklist** (dismissed via `builder-onboarding-dismissed` localStorage):
  - 3 steps: Claim Profile → Add Portfolio → Set Rates
  - Shown only to new builders with incomplete profiles

**Four tabs:**

**1. My Queue**
- Ordered list of active jobs
- Progress bar per job
- Estimated completion dates
- "Log Production Minutes" button

**2. New Requests**
- All `submitted` orders that haven't been quoted yet
- Order card: title, category, dimensions, budget, buyer location
- Expand → **Quote form:**
  - Amount (dollars), Deposit % (default 50), Lead time (weeks), Notes
  - Submit → `POST /api/submit-quote`

**3. My Orders** (active/in-progress)
- List of orders the builder is assigned to
- Per order:
  - **Post Update / Milestone** form → `POST /api/orders/:id/milestones`
  - **Log Production Minutes** → `PATCH /api/orders/:id/production-minutes`
  - **Mark Ready to Ship** → `POST /api/orders/:id/mark-ready`

**4. Tools** (links to sub-pages)
- Business Tools, Profitability Calculator, Design Plans, Makerspaces

**Builder Shell sidebar** (present on all builder pages):
- Dashboard, Portfolio, Business Tools, Profitability, Design Plans, Makerspaces, Import Past Work

---

### `/builder/business-tools` — Builder Business Tools
**Purpose:** Financial analytics for builders.
**Key elements:**
- Revenue charts (monthly, by category)
- Average order value, top clients, commission breakdown
- Performance vs platform average

---

### `/builder/profitability` — Profitability Calculator
**Purpose:** Help builders price jobs accurately.
**Key elements:**
- Input: material costs, hours, overhead
- ZIP-based material price lookup
- Output: suggested price, margin %, break-even
- Rate card management
- API: `POST /api/builder/calculate-profitability` (called on submit, not on page load)

---

### `/builder/makerspaces` — Makerspace Management
**Purpose:** Builder manages their makerspace memberships and finds new spaces.
**Tabs:** My Memberships | Project Usage | Find Makerspaces
**Key elements:**
- Existing memberships with status, access level, certifications
- Project usage log (placeholder — tracking not yet live)
- Analytics summary: hours/month, cost/month (placeholder)
- Find Makerspaces tab → MakerspaceSearch component (searches 65+ US facilities)
- APIs: `GET /api/builder/makerspaces`, `GET /api/builder/makerspace-usages`, `GET /api/builder/makerspace-analytics`

---

### `/builder/past-work` — Import Past Work
**Purpose:** Builder imports portfolio pieces from social media or photo uploads.
**Key elements:**
- URL import (Instagram, TikTok, website)
- Photo upload with metadata (title, category, price, materials)
- Imported items added to builder's portfolio

---

### `/builder-points` — Builder Points & Rewards
**Purpose:** Gamified rewards system for builders based on completed projects.
**Access gates:**
- If no builder profile → shows "Builder Profile Required" with links to `/become-builder` and `/claim-builder`
- If builder exists but ID not verified → shows "ID Verification Required" with verification form
- If verified → shows full points dashboard
**Key elements (verified builders):**
- Points balance, tier progress (Bronze → Silver → Gold → Platinum → Diamond)
- Points history, available rewards catalog
- Community voting participation
- Redemption form

---

### `/builder-equity` — Builder Equity Dashboard
**Purpose:** Shows builder's ownership/equity stake in the platform.

---

### `/design-plans` — Design Plans
**Purpose:** AI-powered build plan generator with time tracking.
**Key elements:**
- Create plan from order or scratch
- AI generates step-by-step build instructions
- Each step: title, description, estimated hours, photo uploads
- Time tracker: start/stop clock per step
- Progress bar across all steps

---

### `/marketplace/browse` — Marketplace Browse
**Purpose:** Browse already-built and for-sale pieces.
**Key elements:**
- Google Map showing listing locations
- Grid of listing cards: photo, title, price, location, seller
- Filter: category, price range, condition, location radius
- Inquiry button → opens contact modal
- API: `GET /api/marketplace/listings?zipCode=...` — returns all non-removed listings

---

### `/admin` — Admin Dashboard ⭐ ADMIN FLOW
**Purpose:** Platform operator tools.
**Canonical URL; `/admin/dashboard` redirects here.**
**Tabs:**

**Overview**
- Total orders, builders, revenue KPIs
- Recent activity feed, pending builder applications count

**Orders**
- Full order table: id, buyer, title, status, builder, quoted price, created date
- Status override dropdown per row → `PUT /api/admin/orders/:id/status`
- Export: `GET /api/admin/export?format=csv` or `?format=json`

**Builders**
- Builder table with verification status
- Approve/reject applications, disable builder toggle

**Feature Flags**
- Toggle feature flags on/off → `PATCH /api/feature-flags/:name`

**Analytics**
- Revenue over time, order funnel, builder performance ranking

---

### `/become-builder` — Builder Signup
**Purpose:** New craftspeople apply to join.
**Multi-step form:**
1. Business info (name, location, bio, founded year)
2. Skills & specialties
3. Portfolio uploads (3+ photos required)
4. Referrals (past client contacts)
5. Verification documents
6. Hourly rate & project minimum

---

### `/claim-builder` — Claim Builder Profile
**Purpose:** Builders find their pre-populated profile and claim it.
**Key elements:**
- Search by name/location
- List of matching pre-existing profiles
- "This is me" → claim flow (submits for admin review)

---

### `/ai-search` — AI Search
**Purpose:** Natural language search for builders or furniture.
**Key elements:**
- Text input: "find me a walnut dining table maker in Boston under $2000"
- AI parses intent, calls `POST /api/builder-match` (OpenAI)
- Returns ranked builder cards with match explanations

---

### `/can-you-build-this` — Can You Build This?
**Purpose:** Upload a photo of furniture; AI determines if it can be custom built.
**Key elements:**
- Photo upload or URL input
- AI visual analysis (OpenAI Vision) → `POST /api/visual-search`
- Returns: complexity rating, estimated cost range, suggested builders, similar portfolio items

---

### `/auth` — Authentication
**Purpose:** Single sign-in entry point via Auth0.
**All legacy paths redirect here:** `/login`, `/test-login`, `/auth-setup`

---

## Key Interactions Across Screens

```
BUYER FLOW:
  Landing → Create Order → Order Tracking → (receive quote) → Accept →
  (watch milestones) → Confirm Delivery → Mark Complete → Leave Review

BUILDER FLOW:
  Builder Dashboard [New Requests tab] → Write Quote → Submit →
  [My Orders tab] → Post Milestones → Mark Ready to Ship

ADMIN FLOW:
  Admin Dashboard → Orders tab → Override status or Export CSV/JSON
  Admin Dashboard → Builders tab → Approve/Reject applications

DISCOVERY FLOW:
  Landing → Builders Map → Builder Profile → Create Order (with builder pre-selected)

CLAIM FLOW:
  Claim Builder Profile → Search → Select profile → Submit claim →
  Admin reviews → Approve → Builder gains access to Builder Dashboard

BUILDER ONBOARDING FLOW:
  Become a Builder (or Claim) → Builder Dashboard (shows checklist) →
  Complete profile → Trust Score rises → Trust badge appears on public profile
```

---

## Navigation Structure

**Unified header** (all pages):
- Logo: "Built *in by for*" (cursive treatment on "in by for")
- Browse Already Built → `/marketplace/browse`
- Get It Built → `#what-do-you-need` anchor (landing page)
- Explore Builders → `#builders` anchor (landing page)
- Builder tools (builders only, desktop): Business Tools, Profitability, Design Plans, Project Estimator, Makerspaces
- Log In / User avatar dropdown (Profile, My Orders, Settings, Log Out)
- Mobile hamburger: Builder Tools as collapsible accordion section

**Mobile bottom navigation** (5 items, mobile only, auto-hides on scroll down):
- Home (`/`) | Explore (`/explore`) | + Order CTA (`/create-order`, elevated) | My Orders (`/orders`) | Profile/Login

**Builder Shell sidebar** (builder tool pages only):
- Dashboard, Portfolio, Business Tools, Profitability, Design Plans, Makerspaces, Import Past Work

**No additional nav items** should be added without explicit instruction.

---

## Security & Data Policies

- `GET /api/builders` and `GET /api/builders/:id` — sensitive fields (phone, address, admin notes) scrubbed for unauthenticated requests
- Rate limiting: 120 req/min global, 40 req/min on public builder/listing reads
- `robots.txt` disallows `/api/` and `/admin/` for all crawlers; AI bots explicitly blocked
- Helmet security headers active on all responses

---

## Trust Score System

Builders earn a 0–100 trust score based on profile completeness:
| Points | Criterion |
|--------|-----------|
| 15 | Has a profile photo |
| 15 | Has a bio (≥50 chars) |
| 10 | Has a business name |
| 10 | Has a location (city/state) |
| 10 | Has at least 1 specialty |
| 10 | Has portfolio items |
| 10 | Has an hourly rate set |
| 10 | Has a completed order |
| 5 | Has a phone number |
| 5 | Has a website |

**Trust levels:**
- 0–24: New Builder
- 25–49: Getting Started
- 50–74: Established
- 75–89: Trusted
- 90–100: Top Builder ⭐

Badge shown on builder cards (builders page) and builder profile page.
Score fetched via `GET /api/builder/profile-score` (auth) and `GET /api/builders/:id/trust-level` (public).
