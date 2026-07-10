# MVP Improvements — Review Document
**Built In By For** · July 2026

---

## Overview

Four phases of targeted improvements were made to the platform, covering identity/navigation, builder activation, buyer discovery, and trust/payment. This document describes each change, the page it lives on, and the key interaction details.

---

## Phase 1 — Foundation & Identity

### 1.1 Unified Navigation Header
**Pages affected:** All pages sitewide

**What changed:**  
`header.tsx` was changed to re-export the `UnifiedHeader` component, so every page that imports `Header` automatically gets the same full-featured nav — logo, main links, user auth state, and a Sheet-based mobile drawer — without any page-by-page changes.

**Interaction detail:**
- Desktop: horizontal nav bar with "Browse Already Built," "Get It Built," "Explore Builders," and auth buttons
- Mobile: hamburger icon opens a slide-in drawer with the same links
- No new navigation items were added (policy preserved)

---

## Phase 2 — Builder Activation

### 2.1 Onboarding Fork — Share vs. Take Orders
**Page:** `/become-builder` (builder-signup.tsx)

**What changed:**  
Early in the signup flow, builders are asked what they want to do on the platform before committing to a full profile.

**Interaction detail:**
| Option | Label | Description |
|--------|-------|-------------|
| A | Share my work | Public portfolio only; no order inbox |
| B | Take custom orders | Full profile with quote requests and payments |

Selecting Option A skips the rate/availability fields. Selecting Option B shows the full form. The selection is stored so the dashboard adapts accordingly.

---

### 2.2 Gated Features — Points, Equity, Analytics
**Page:** `/builder-dashboard` (builder-dashboard.tsx)

**What changed:**  
Three advanced features are locked until a builder has completed at least 2 paid orders.

**Interaction detail:**
- **Before 2 completions:** A subtle pill reads *"Points & Equity unlock after 2 more completed orders"* in the dashboard header. The Points and Equity nav buttons are disabled/hidden. The Analytics tab is not shown in the tab strip.
- **After 2 completions:** All three appear normally. The tab strip expands from 4 tabs to 5.
- `completedOrders` is calculated live from `builderOrders` filtered by `status === 'completed'`.

---

### 2.3 Builder Command-Center Shell
**Pages affected:** `/builder-dashboard` (and extensible to all builder tool pages)

**What changed:**  
A new `BuilderShell` component wraps the builder dashboard. It renders the `UnifiedHeader` at the top and adds a persistent left-sidebar navigation on large screens (`lg:` breakpoint and above).

**Sidebar navigation items:**
| Icon | Label | Route |
|------|-------|-------|
| LayoutDashboard | Dashboard | /builder-dashboard |
| FolderImage | Portfolio | /portfolio |
| ClipboardList | Design Plans | /design-plans |
| Calculator | Project Estimator | /project-estimator |
| Briefcase | Business Tools | /builder/business-tools |
| TrendingUp | Profitability | /builder/profitability |
| Building2 | Makerspaces | /builder/makerspaces |
| Trophy | Points & Rewards | /builder-points |
| TrendingUp | Equity | /builder-equity |

**Interaction detail:**
- Active route is highlighted with a teal background pill and a right chevron
- Mobile: sidebar is hidden; builder navigates via the main header
- Sidebar is `sticky top-20 self-start` so it stays in view while scrolling

---

## Phase 3 — Buyer Discovery

### 3.1 Create Order — Step-by-Step Wizard
**Page:** `/create-order` → Describe tab (create-order.tsx)

**What changed:**  
The single long form was replaced with a 4-step guided configurator. Progress is shown as a dot/bar indicator ("Step 1 of 4").

**Step breakdown:**

#### Step 1 — What are you building?
- Visual grid of 11 category cards, each with an emoji and label
- Categories: Dining Table, Coffee Table, Desk/Workstation, Bed Frame, Shelving/Bookcase, Cabinet/Storage, Chair/Seating, Bench, Outdoor Furniture, Custom Built-in, Other
- Continue button is disabled until a category is selected
- If arriving via URL `?method=form&type=dining_table`, category is pre-filled and wizard jumps to Step 2

#### Step 2 — Size & Materials
- Three dimension inputs: Width / Height / Depth (in inches), laid out as a 3-column grid
- Wood species dropdown (12 options from White Oak to Mahogany)
- If a premium wood is selected (Walnut, Cherry, Teak, Mahogany), an amber note appears: *"Premium species — expect a higher price range"*
- All fields optional; skippable with Continue

#### Step 3 — Finish & Options
- Finish dropdown (10 options, from Natural/Unfinished to Custom)
- 8 special-option checkboxes: Mortise & Tenon, Dovetail drawers, Live edge slab, Adjustable shelves, Soft-close hardware, Breadboard ends, Inlay/marquetry, Metal accents/legs

#### Step 4 — Final Details + Fair Price Estimate
- **Fair Price Estimate** (teal banner, shown at this step only):
  - Displays a ballpark range calculated from category, wood species, and selected options
  - Formula: base range per category × wood multiplier (1.35× for premium woods) × options multiplier (1 + 6% per option), rounded to nearest $100
  - Example: Walnut dining table with 2 options ≈ $1,300 – $6,500
  - Labeled as non-binding: *"Ballpark based on your category, wood choice, and options. Builder quotes may vary."*
- Title field (required)
- Description textarea (required, minimum 10 characters)
- Optional budget field with a $ prefix icon
- Submit button creates the order and redirects to order tracking

**Other tabs preserved:**
- **AI Assist tab:** Paste or dictate a natural-language description; AI fills in Title, Category, Description, Wood Species, then jumps to Step 4
- **Photo Upload tab:** Upload up to 5 reference photos; prompts builder to describe the piece after upload

---

### 3.2 Unified Search in Explore
**Page:** `/explore` (explore.tsx)

**What changed:**  
A natural-language search bar was added to the sticky Explore header, above the Builders/Marketplace tabs.

**Interaction detail:**
- Placeholder: *"Search builders, styles, or already-built pieces…"*
- On submit, the query is parsed for intent:
  - If it contains words like "buy," "already built," or "in stock" → switches to the Marketplace tab
  - Otherwise → stays on the Builders tab
- The query is passed down as `externalSearch` to the embedded `Builders` or `MarketplaceBrowse` components
- Builders component: syncs the query into its internal `searchQuery` state, which feeds the `/api/builders?search=` call
- Marketplace component: filters `filteredListings` client-side against `title + description + category`
- A "Clear" button and ✕ icon in the input let the user reset
- Active query is shown as a label: *Results for "walnut desk"*

---

## Phase 4 — Trust & Payment

### 4.1 Verified Badges on Builder Profile
**Page:** `/builder/:id` (builder-profile.tsx)

**What changed:**  
Contextual trust badges are shown next to the builder's name, each with an explanatory tooltip on hover.

**Badge logic:**
| Badge | Condition | Color | Tooltip |
|-------|-----------|-------|---------|
| Verified Builder | 3+ reviews on platform | Blue | "Has completed 3+ reviewed orders. Identity and work quality confirmed." |
| Insured | `builder.isInsured === true` | Emerald | "Carries general liability insurance. Your project is protected." |
| X yr exp | `yearsExperience >= 5` | Amber | "X years of professional woodworking experience." |

**Interaction detail:**
- Badges appear inline after the builder's name, wrapping on small screens
- Tooltips use Radix `TooltipProvider` — appear on hover/focus, positioned `side="right"`
- Trust pills from reviews (Quality %, On-time %, Recommend %) remain below the name row, unchanged

---

### 4.2 Build Guarantee Banner
**Page:** `/order-tracking/:id` (order-tracking.tsx)

**What changed:**  
A teal/emerald banner is shown to the buyer on the order timeline when a quote is pending their Accept/Decline decision.

**Content:**
> 🛡️ **Built In By For Build Guarantee**
> Your payment is held in escrow and only released when you confirm the piece meets your expectations. If something's wrong, we'll work with you and the builder to make it right.

**Interaction detail:**
- Appears between the order summary and the Accept/Decline action buttons
- Only shown to the buyer (not the builder) and only in the `quote_sent` / `pending_acceptance` state
- Does not show once the order is accepted, in progress, or complete

---

### 4.3 Transparent Price Breakdown on Payment Milestones
**Page:** `/orders/:id/payments` (payment-milestones.tsx)

**What changed:**  
A "Where does your money go?" section appears below the milestone cards whenever the total order amount is greater than zero.

**Breakdown:**
| Category | % | Bar color |
|----------|---|-----------|
| Materials (wood, hardware, supplies) | 40% | Amber |
| Builder labor & craftsmanship | 55% | Primary teal |
| Platform & payment processing | 5% | Gray |

**Interaction detail:**
- Each row shows percentage, computed dollar amount (e.g., "$1,200"), and an animated progress bar
- A footnote reads: *"Approximate breakdown. Actual split varies by project and builder quote."*
- Dollar amounts update dynamically with the order's total

---

### 4.4 Dispute Path — "Something Wrong?"
**Page:** `/orders/:id/payments` (payment-milestones.tsx)

**What changed:**  
An orange alert section is anchored at the bottom of the payment milestones page.

**Content:**
> ⚠️ **Something wrong?**
> If the piece doesn't match what was agreed, arrived damaged, or wasn't delivered — your payment is protected. You can dispute any milestone before releasing funds to the builder.
> [Open a dispute on this order →]
> *Our team typically responds within 24 hours. All payments remain in escrow during review.*

**Interaction detail:**
- Link navigates to `/orders/:id` (the order tracking/messaging page) where the dispute can be initiated
- Styled with orange border + orange-50 background to signal urgency without alarm
- Always visible on the payments page regardless of milestone status

---

## Base Price Reference (Fair Price Estimate)

Used in the Create Order wizard at Step 4.

| Category | Low | High |
|----------|-----|------|
| Dining Table | $900 | $4,500 |
| Coffee Table | $450 | $2,000 |
| Desk / Workstation | $550 | $2,800 |
| Bed Frame | $650 | $3,200 |
| Shelving / Bookcase | $350 | $1,600 |
| Cabinet / Storage | $550 | $2,800 |
| Chair / Seating | $350 | $1,600 |
| Bench | $250 | $1,100 |
| Outdoor Furniture | $450 | $2,200 |
| Custom Built-in | $1,200 | $7,000 |
| Other | $500 | $3,000 |

**Multipliers:**
- Premium wood (Walnut, Cherry, Teak, Mahogany): ×1.35
- Each selected option: +6% (compounding)

---

## Files Changed

| File | Change |
|------|--------|
| `client/src/components/header.tsx` | Re-exports UnifiedHeader |
| `client/src/components/builder-shell.tsx` | New — left-nav command center layout |
| `client/src/pages/builder-signup.tsx` | Share vs. take-orders fork |
| `client/src/pages/builder-dashboard.tsx` | Gates advanced features; wraps in BuilderShell |
| `client/src/pages/create-order.tsx` | Full rewrite: 4-step wizard + fair price estimate |
| `client/src/pages/explore.tsx` | Unified search bar + passes externalSearch down |
| `client/src/pages/builders.tsx` | Accepts externalSearch prop |
| `client/src/pages/marketplace-browse.tsx` | Accepts externalSearch prop; client-side filter |
| `client/src/pages/order-tracking.tsx` | Build Guarantee banner |
| `client/src/pages/payment-milestones.tsx` | Price breakdown bars + dispute path |
| `client/src/pages/builder-profile.tsx` | Verified/Insured/Experience badge tooltips |
