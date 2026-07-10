# Built In By For — Screen & Interaction Survey
**Complete UX inventory · July 2026**

---

## How to read this document

Each screen entry lists:
- **Route** — URL path in the app
- **Who sees it** — Buyer / Builder / Both / Admin / Public
- **Purpose** — one-line job of the screen
- **Key data shown** — what information is on screen
- **Primary interactions** — what the user can do
- **Edge states** — empty, loading, error, or auth-gated states

---

## 1. Public / Landing

### 1.1 Landing Page
**Route:** `/`  
**Who:** Public  
**Purpose:** Introduce the platform and funnel visitors toward browsing or requesting work.

**Key data shown:**
- Hero section with tagline and primary CTAs
- Builder map preview (Google Maps cluster of local builders)
- Featured portfolio imagery / collage
- How it works (3-step explanation)
- Trust indicators (number of builders, pieces completed)

**Primary interactions:**
- "Browse Already Built" → `/marketplace/browse`
- "Get It Built" → `/create-order`
- "Explore Builders" → `/explore`
- Log In / Sign Up → `/auth`

**Edge states:**
- Map loads async; shows spinner until Google Maps initialises
- Builder count pulled from API; shows cached number if API slow

---

### 1.2 Auth Page
**Route:** `/auth`  
**Who:** Public  
**Purpose:** Sign in or create an account via Auth0.

**Primary interactions:**
- "Continue with Google" OAuth
- "Continue with Email" (email + OTP flow)
- Redirects to `/dashboard` after authentication

---

### 1.3 Browse Furniture
**Route:** `/browse`  
**Who:** Public  
**Purpose:** Gallery of completed pieces — both platform orders and imported builder portfolios.

**Key data shown:**
- Photo grid of furniture pieces
- Category filter chips
- "Built via platform" vs "Built by [builder]" source badge
- Builder name link

**Primary interactions:**
- Filter by category
- Click piece → builder profile or order detail

---

## 2. Explore (unified discovery hub)

### 2.1 Explore
**Route:** `/explore`  
**Who:** Public  
**Purpose:** Single entry point for discovering builders AND already-built pieces, with a shared search bar.

**Key data shown:**
- Sticky header with compass icon, natural-language search input, and Builders/Marketplace tabs
- Active tab content (see 2.2 or 2.3)
- Active search query label with "Clear" option

**Primary interactions:**
- Type query → routes to Builders tab (default) or Marketplace tab (if buy intent detected)
- Switch tabs manually
- Clear search

---

### 2.2 Builders Tab (inside Explore or standalone)
**Route:** `/explore` (Builders tab) · `/builders`  
**Who:** Public  
**Purpose:** Find and filter local furniture builders.

**Key data shown:**
- Builder cards: name, location, specialties, trust pills (quality %, on-time %, recommend %)
- Google Maps with builder pins clustered by geography
- Filter bar: search text, location/ZIP, radius slider, maturity filter
- Advanced Search: specialty, material, style, availability
- Builder count ("54 builders found")

**Primary interactions:**
- Search by keyword, location, or specialty
- Toggle Map / List view
- Click builder card → `/builder/:id`
- Adjust radius slider → re-queries API
- Advanced filters panel toggle

**Edge states:**
- No builders found → empty state with "Try broadening your search"
- Map error (API key) → shows list view fallback

---

### 2.3 Marketplace Tab (inside Explore or standalone)
**Route:** `/explore` (Marketplace tab) · `/marketplace/browse`  
**Who:** Public  
**Purpose:** Browse completed furniture pieces available for direct purchase.

**Key data shown:**
- Furniture cards: photo, title, price, category badge, seller location
- Taxonomy category sidebar (Tables, Seating, Storage, Bedroom, Outdoor…)
- Sub-category refinement
- Price range filter
- Sort: Newest, Price low-high, Price high-low
- Map view (pins for listing locations)

**Primary interactions:**
- Filter by top-level and sub-category
- Adjust price range
- Toggle Grid / List view
- Toggle Map view
- Click listing → detail modal or inquiry flow
- "Make an Offer" / "Ask a Question" opens inquiry dialog

**Edge states:**
- Empty category → "No listings in this category yet"
- Loading skeleton grid

---

## 3. Builder Discovery

### 3.1 Builder Profile
**Route:** `/builder/:id`  
**Who:** Public  
**Purpose:** Full profile page for a single builder — their work, trust signals, and CTA to request a custom piece.

**Key data shown:**
- Avatar, business name, location
- Trust badges (Verified Builder if 3+ reviews; Insured; X yr exp) with tooltip explanations
- Trust pills from reviews: quality %, on-time %, recommend %
- Review count and individual review cards (quality ✓/✗, timing ✓/✗, recommend thumbs)
- Specialties badges
- Hourly rate
- Bio
- Portfolio tab: photo grid of past work with source badges
- Reviews tab: full list of buyer reviews

**Primary interactions:**
- "Request Custom Piece" → opens `FurnitureRequestForm` modal
- Like/favourite builder (heart icon)
- Portfolio image click → lightbox / larger view
- Switch Portfolio/Reviews tabs

**Edge states:**
- New builder (0 reviews) → "New to Built In By For" text
- No portfolio items → "No portfolio items yet" empty state

---

## 4. Buyer Flow

### 4.1 Create Order — Wizard
**Route:** `/create-order`  
**Who:** Buyers (must be authenticated to submit)  
**Purpose:** Guided, 4-step form to request a custom piece from builders.

**Tabs:**
| Tab | Purpose |
|-----|---------|
| Describe (wizard) | Step-by-step guided configurator |
| AI Assist | Natural-language description → AI generates draft |
| Photo Upload | Upload reference photos |

**Wizard steps:**

**Step 1 — What are you building?**
- 11 emoji category cards (Dining Table, Coffee Table, Desk, Bed Frame, etc.)
- Continue disabled until selection made

**Step 2 — Size & Materials**
- Width / Height / Depth inputs (inches)
- Wood species dropdown (12 options)
- Premium wood warning badge (Walnut, Cherry, Teak, Mahogany)

**Step 3 — Finish & Options**
- Finish dropdown (10 options)
- 8 special-option checkboxes (Mortise & Tenon, Dovetail, Live edge, etc.)

**Step 4 — Final Details**
- Fair Price Estimate banner (teal) — live range from category + wood + options
- Title (required)
- Description (required, 10 char min)
- Budget (optional, non-binding)
- Submit button

**Primary interactions:**
- Navigate forward/back between steps
- Category card click to select
- Live price estimate updates as options change
- AI Assist: paste description → Generate → auto-fills and jumps to Step 4
- Photo tab: drag-drop up to 5 images

**Edge states:**
- Not authenticated → toast on submit + sign-in prompt
- AI generation error → error toast, falls back to manual

---

### 4.2 Orders List
**Route:** `/orders`  
**Who:** Buyers & Builders  
**Purpose:** List of all orders associated with the authenticated user.

**Key data shown:**
- Order cards: title, status badge, builder/buyer name, creation date, quote amount
- Status badges: Draft, Submitted, Quoted, Deposit Pending, In Progress, Completed, Cancelled

**Primary interactions:**
- Click order → `/orders/:id`

---

### 4.3 Order Tracking
**Route:** `/orders/:id`  
**Who:** Buyers & Builders  
**Purpose:** Full order lifecycle view — timeline, messages, and actions.

**Key data shown:**
- Order header: title, status, builder/buyer info, creation date
- Order timeline with status milestones
- Build Guarantee banner (buyer-only, shown when quote is pending acceptance)
- Quote details with Accept / Decline buttons (buyer-only, quoted state)
- Message thread (real-time via WebSocket)
- Order updates / progress posts with photos
- Active Design Plans link

**Primary interactions (buyer):**
- Accept or Decline a quote
- Send messages
- Upload progress photos (if builder)
- View payment milestones

**Primary interactions (builder):**
- Post order updates with photos
- Mark milestones as complete
- Request payment release

**Edge states:**
- No messages yet → empty thread state
- Quote not yet submitted → "Waiting for builder to send quote"

---

### 4.4 Payment Milestones
**Route:** `/orders/:id/payments`  
**Who:** Buyers  
**Purpose:** Stripe-powered escrow payment flow broken into project milestones.

**Key data shown:**
- Progress bar showing paid vs total
- Milestone cards: title, description, percentage, dollar amount, status (pending/ready/paid), due date
- Status badges and "Pay Now" buttons
- Where does your money go? breakdown:
  - 40% Materials (amber bar)
  - 55% Builder labor (teal bar)
  - 5% Platform (gray bar)
- Payment history list
- "Something wrong?" dispute section (orange)

**Primary interactions:**
- Click "Pay Now" → Stripe Elements dialog → payment
- View paid milestone history
- "Open a dispute on this order →" link to `/orders/:id`

**Edge states:**
- No milestones set yet → "Builder has not set up milestones"
- No payments made → empty payment history

---

## 5. Builder Tools — Command Center

### 5.1 Builder Dashboard
**Route:** `/builder-dashboard`  
**Who:** Builders (authenticated)  
**Purpose:** Central operations hub for a builder's business on the platform.

**Layout:** `BuilderShell` wrapper — UnifiedHeader + persistent left-sidebar nav (lg screens).

**Sidebar links:**
Dashboard · Portfolio · Design Plans · Project Estimator · Business Tools · Profitability · Makerspaces · Points & Rewards · Equity

**Key data shown:**
- Onboarding checklist (for new builders): Claim Profile / Add Portfolio / Set Rates
- Stats strip: Total Orders, Active Orders, Queue Length, Completed, Reviews
- "Points & Equity unlock after N more completed orders" (if < 2 completed)
- Tabs: My Queue / New Requests / My Orders / Journal / Analytics (if ≥ 2 completed)

**My Queue tab:**
- Drag-reorderable project queue with stage tracking (Rough Lumber → Finishing)
- Inline stage updater per project

**New Requests tab:**
- Incoming buyer requests with accept / decline / quote actions

**My Orders tab:**
- All active and historical orders with status and quick links

**Journal tab:**
- Build journal entries with text, photos, video links

**Analytics tab (gated: ≥ 2 completed orders):**
- Revenue charts, completion rate, review scores, response time

**Primary interactions:**
- Post project updates with photos
- Send quotes to buyers
- Accept / decline requests
- Drag-reorder queue
- Navigate to order detail

---

### 5.2 Portfolio Management
**Route:** `/portfolio`  
**Who:** Builders  
**Purpose:** Add, edit, and delete individual portfolio pieces.

**Key data shown:**
- Grid of portfolio cards with image, title, category, price
- Add / Edit / Delete controls per item

**Primary interactions:**
- "Add Item" → form dialog (title, description, category, image upload, price)
- Edit icon → edit dialog pre-filled
- Trash icon → delete with confirmation
- Image upload (single file per item)

---

### 5.3 Past Work Import *(new)*
**Route:** `/builder/past-work`  
**Who:** Builders  
**Purpose:** Bulk-import a builder's pre-platform work history — images, Instagram links, website URLs. AI extracts structured metadata. Imported pieces are tagged "Built by [Builder]" not "Built via platform."

*(See feature spec below)*

---

### 5.4 Design Plans
**Route:** `/design-plans`  
**Who:** Builders  
**Purpose:** AI-powered step-by-step build plans linked to orders.

**Key data shown:**
- Plan list per order: title, progress bar, step count
- Step detail: description, estimated time, completion checkbox, time tracker, photo upload

**Primary interactions:**
- Generate AI plan from order details
- Check off steps as complete
- Log actual time spent
- Upload step-completion photos

---

### 5.5 Project Estimator
**Route:** `/project-estimator`  
**Who:** Builders  
**Purpose:** Price a project from scratch using materials, labor, and overhead inputs.

**Key data shown:**
- Material line items with quantity + unit cost
- Labor hours × hourly rate
- Overhead percentage
- Summary: total cost, suggested price (with margin), profit

**Primary interactions:**
- Add / remove line items
- Adjust hours and rates
- Export or copy estimate

---

### 5.6 Business Tools
**Route:** `/builder/business-tools`  
**Who:** Builders  
**Purpose:** Marketing, financial, and operational tools.

**Key data shown:**
- Revenue overview
- Customer messaging metrics
- Social sharing tools
- Marketing copy generator

---

### 5.7 Profitability Dashboard
**Route:** `/builder/profitability`  
**Who:** Builders  
**Purpose:** ZIP-code-based pricing predictions and rate card management.

**Key data shown:**
- Historical earnings by category
- Break-even analysis
- Hourly rate benchmarks vs local market
- Rate card: set minimum project size, rush fees, travel fees

---

### 5.8 Makerspaces
**Route:** `/builder/makerspaces`  
**Who:** Builders  
**Purpose:** Associate with local makerspaces to add credibility and access shared tools.

**Key data shown:**
- 65+ verified US makerspace database
- Map of nearby facilities
- Builder's associated spaces

**Primary interactions:**
- Search by ZIP / name
- Add association to profile
- View facility details (equipment, hours, cost)

---

### 5.9 Points & Rewards
**Route:** `/builder-points`  
**Who:** Builders (gated: ≥ 2 completed orders)  
**Purpose:** Track and redeem platform reward points.

---

### 5.10 Equity
**Route:** `/builder-equity`  
**Who:** Builders (gated: ≥ 2 completed orders)  
**Purpose:** Track builder equity stake in the platform.

---

### 5.11 Builder Signup / Onboarding
**Route:** `/become-builder`  
**Who:** Public (authenticated)  
**Purpose:** Register as a builder. Early fork: "Share my work only" vs "Take custom orders."

**Steps:**
1. Fork choice (share vs orders)
2. Business name, location, specialties
3. Bio and portfolio starter images
4. Rate card (if taking orders)
5. Availability

---

### 5.12 Claim Builder Profile
**Route:** `/claim-builder`  
**Who:** Builders imported from external sources  
**Purpose:** Claim an existing builder profile that was created from external data.

---

## 6. Marketplace Selling

### 6.1 Create Listing
**Route:** `/marketplace/create`  
**Who:** Builders  
**Purpose:** List a completed piece for direct sale.

**Key data shown:**
- Photo upload (multiple)
- Title, description, category, price
- Condition, dimensions, location
- Shipping options

---

### 6.2 My Listings
**Route:** `/marketplace/list`  
**Who:** Builders  
**Purpose:** Manage active and sold listings.

---

## 7. User Account

### 7.1 Dashboard (Home)
**Route:** `/dashboard`  
**Who:** Authenticated users  
**Purpose:** Personalised landing page after login — shows relevant content based on role.

**For buyers:** Active orders, recent builders viewed, recommended pieces  
**For builders:** Quick stats, new requests badge, recent messages

---

### 7.2 Profile
**Route:** `/profile`  
**Who:** Authenticated users  
**Purpose:** View and edit personal account information.

---

### 7.3 Settings
**Route:** `/settings`  
**Who:** Authenticated users  
**Purpose:** Notification preferences, payment methods, account security.

---

## 8. Admin

### 8.1 Admin Dashboard
**Route:** `/admin`  
**Who:** Admins only  
**Purpose:** Platform-wide metrics, user management, feature testing.

**Key data shown:**
- Platform stats: total orders, total builders, total GMV
- Recent orders table
- Builder verification queue
- Social/voting metrics
- Regression testing suite link

---

### 8.2 Admin Builders
**Route:** `/admin/builders`  
**Who:** Admins  
**Purpose:** Review and manage builder profiles, verification status, flagged accounts.

---

### 8.3 Admin Points
**Route:** `/admin/points`  
**Who:** Admins  
**Purpose:** Manage point awards, redemptions, and point economy settings.

---

### 8.4 Regression Testing
**Route:** `/admin/regression-testing`  
**Who:** Admins  
**Purpose:** Run automated checks on platform features before releases.

---

## 9. Tools & Special Pages

### 9.1 AI Search
**Route:** `/ai-search`  
**Who:** Public  
**Purpose:** Natural-language search using OpenAI to match buyers with builders and portfolio pieces.

---

### 9.2 Can You Build This?
**Route:** `/can-you-build-this`  
**Who:** Public  
**Purpose:** Upload a photo of any furniture piece and instantly see which local builders could make it.

---

### 9.3 Enhanced Communication
**Route:** `/enhanced-communication`  
**Who:** Builders & Buyers  
**Purpose:** Video calls, voice messages, and file sharing within an order thread.

---

### 9.4 Supplier Dashboard
**Route:** `/supplier`  
**Who:** Suppliers / partners  
**Purpose:** Manage product listings and partnerships with builders.

---

## 10. Navigation & Global Components

### 10.1 UnifiedHeader
**Present on:** All pages  
**Desktop:** Logo · "Browse Already Built" · "Get It Built" · "Explore Builders" · Auth button  
**Mobile:** Logo + hamburger → Sheet drawer with same links

### 10.2 BuilderShell (sidebar)
**Present on:** `/builder-dashboard` and builder tool pages  
**lg+ screens:** Fixed left sidebar (224px) with 9 builder tool links  
**Mobile:** Sidebar hidden; navigation via UnifiedHeader or in-page back button

### 10.3 MobileNavigation
**Present on:** All pages (mobile only)  
**Bottom tab bar:** Home · Explore · Create · Orders · Profile

### 10.4 PWAInstaller
**Present on:** All pages  
**Shows install prompt for Progressive Web App on supported browsers**

---

## 11. Key State Machines

### Order Status Machine (9 states)
```
draft → submitted → quoted → deposit_pending → in_progress → completed
                                                           ↘ cancelled (any point)
pending → (alias for submitted)
accepted → (alias for deposit_pending)
```

### Builder Feature Gates
| Feature | Condition |
|---------|-----------|
| Analytics tab | completedOrders ≥ 2 |
| Points & Rewards page | completedOrders ≥ 2 |
| Equity page | completedOrders ≥ 2 |
| Verified Builder badge | reviews ≥ 3 |
| Experience badge | yearsExperience ≥ 5 |

### Portfolio Source Types
| Source Type | Display Label | Use |
|-------------|--------------|-----|
| upload | Built by [name] | Single image upload |
| instagram | Built by [name] | Imported from Instagram |
| website | Built by [name] | Scraped from portfolio site |
| manual | Built by [name] | Hand-entered by builder |
| platform_order | Built in by for | Completed platform order |

---

## 12. Price Estimate Reference (Create Order wizard)

| Category | Low | High |
|----------|-----|------|
| Dining Table | $900 | $4,500 |
| Coffee Table | $450 | $2,000 |
| Desk | $550 | $2,800 |
| Bed Frame | $650 | $3,200 |
| Shelving | $350 | $1,600 |
| Cabinet | $550 | $2,800 |
| Chair | $350 | $1,600 |
| Bench | $250 | $1,100 |
| Outdoor | $450 | $2,200 |
| Custom Built-in | $1,200 | $7,000 |

Premium wood multiplier: ×1.35 · Each option: +6%
