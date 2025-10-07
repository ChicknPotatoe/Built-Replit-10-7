# Built In By For - Site Architecture & Wireframes

## Site Structure Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     BUILT IN BY FOR                         │
│              Furniture Marketplace Platform                 │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│  MAIN NAVIGATION                                            │
│  [Home] [Browse Already Built] [Get It Built] [Browse      │
│         Builders] [Login/Profile]                           │
└─────────────────────────────────────────────────────────────┘
```

---

## 1. HOME PAGE (/)
```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│  ╔═══════════════════════════════════════════════════════╗ │
│  ║         HERO SECTION - Video Background              ║ │
│  ║                                                       ║ │
│  ║    "Connect with Local Furniture Craftspeople"       ║ │
│  ║                                                       ║ │
│  ║    [Browse Already Built]  [Get It Built]            ║ │
│  ╚═══════════════════════════════════════════════════════╝ │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │   GOOGLE MAPS - Builder Locations                   │   │
│  │   • Clustered markers showing local builders        │   │
│  │   • Interactive map with builder density            │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  FEATURED BUILDERS CAROUSEL                                 │
│  ┌────────┐  ┌────────┐  ┌────────┐  ┌────────┐           │
│  │Builder │  │Builder │  │Builder │  │Builder │           │
│  │Card 1  │  │Card 2  │  │Card 3  │  │Card 4  │           │
│  │★★★★★   │  │★★★★☆   │  │★★★★★   │  │★★★★☆   │           │
│  └────────┘  └────────┘  └────────┘  └────────┘           │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. BROWSE BUILDERS (/builders)
```
┌─────────────────────────────────────────────────────────────┐
│  FILTERS & SEARCH                                           │
│  ┌────────────────────┐  ┌────────────────────┐            │
│  │ Location/ZIP Code  │  │ Specialty Filter   │            │
│  └────────────────────┘  └────────────────────┘            │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │           GOOGLE MAPS - All Builders                │   │
│  │           With location clustering                  │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  BUILDER GRID                                               │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────┐│
│  │ Builder Card    │  │ Builder Card    │  │ Builder Card││
│  │ [Photo]         │  │ [Photo]         │  │ [Photo]     ││
│  │ Business Name   │  │ Business Name   │  │ Business    ││
│  │ Location        │  │ Location        │  │ Location    ││
│  │ ★★★★★ (45)      │  │ ★★★★☆ (23)      │  │ ★★★★★ (67)  ││
│  │ Specialties     │  │ Specialties     │  │ Specialties ││
│  │ [View Profile]  │  │ [View Profile]  │  │ [View]      ││
│  └─────────────────┘  └─────────────────┘  └─────────────┘│
└─────────────────────────────────────────────────────────────┘
```

---

## 3. BROWSE ALREADY BUILT (/browse-furniture)
```
┌─────────────────────────────────────────────────────────────┐
│  FURNITURE SEARCH & FILTERS                                 │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐       │
│  │ Category │ │ Style    │ │ Price    │ │ Material │       │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘       │
│                                                             │
│  FURNITURE GRID - Portfolio Items                           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │ [Image]      │  │ [Image]      │  │ [Image]      │     │
│  │ Table Name   │  │ Chair Name   │  │ Shelf Name   │     │
│  │ By Builder X │  │ By Builder Y │  │ By Builder Z │     │
│  │ $1,500       │  │ $450         │  │ $890         │     │
│  │ [Contact]    │  │ [Contact]    │  │ [Contact]    │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│                                                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │ [Image]      │  │ [Image]      │  │ [Image]      │     │
│  │ Desk Name    │  │ Cabinet      │  │ Bookshelf    │     │
│  │ By Builder A │  │ By Builder B │  │ By Builder C │     │
│  │ $2,200       │  │ $1,100       │  │ $675         │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└─────────────────────────────────────────────────────────────┘
```

---

## 4. GET IT BUILT - Request Form (/create-order)
```
┌─────────────────────────────────────────────────────────────┐
│  CUSTOM FURNITURE REQUEST FORM                              │
│                                                             │
│  ┌────────────────────────────────────────────────────┐    │
│  │ What would you like built?                         │    │
│  │ ┌────────────────────────────────────────────────┐ │    │
│  │ │ [Text Area - Description]                      │ │    │
│  │ └────────────────────────────────────────────────┘ │    │
│  └────────────────────────────────────────────────────┘    │
│                                                             │
│  ┌─────────────────┐  ┌─────────────────┐                  │
│  │ Category        │  │ Budget Range    │                  │
│  │ [Dropdown]      │  │ [Slider]        │                  │
│  └─────────────────┘  └─────────────────┘                  │
│                                                             │
│  IMAGE UPLOAD                                               │
│  ┌────────────────────────────────────────────────────┐    │
│  │  Drag & drop inspiration images or reference photos│    │
│  │  [+] [+] [+] [+]                                   │    │
│  └────────────────────────────────────────────────────┘    │
│                                                             │
│  AI-POWERED FEATURES                                        │
│  ┌────────────────────────────────────────────────────┐    │
│  │ □ Use AI Visual Search to find similar designs    │    │
│  │ □ Get AI Builder Matching recommendations         │    │
│  └────────────────────────────────────────────────────┘    │
│                                                             │
│  [Submit Request]                                           │
└─────────────────────────────────────────────────────────────┘
```

---

## 5. MARKETPLACE - Resale (/marketplace-browse)
```
┌─────────────────────────────────────────────────────────────┐
│  MARKETPLACE FILTERS                                        │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐       │
│  │ Location │ │ Condition│ │ Price    │ │ Category │       │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘       │
│                                                             │
│  MARKETPLACE LISTINGS                                       │
│  ┌───────────────────────────────────────────────────┐     │
│  │ [Image]  Custom Oak Dining Table                  │     │
│  │          Original: $2,500 → Asking: $1,200        │     │
│  │          Excellent Condition | Pickup/Delivery    │     │
│  │          Location: Chicago, IL 60601              │     │
│  │          [Message Seller]  [Make Offer]           │     │
│  └───────────────────────────────────────────────────┘     │
│                                                             │
│  ┌───────────────────────────────────────────────────┐     │
│  │ [Image]  Walnut Bookshelf                         │     │
│  │          Original: $1,800 → Asking: $900          │     │
│  │          Good Condition | Pickup Only             │     │
│  │          Location: Portland, OR 97201             │     │
│  │          [Message Seller]  [Make Offer]           │     │
│  └───────────────────────────────────────────────────┘     │
└─────────────────────────────────────────────────────────────┘
```

---

## 6. BUILDER PROFILE (/builder-profile/:id)
```
┌─────────────────────────────────────────────────────────────┐
│  BUILDER HEADER                                             │
│  ┌────────┐  ┌─────────────────────────────────────────┐   │
│  │ Photo  │  │ Business Name                           │   │
│  │        │  │ ★★★★★ (127 reviews)                     │   │
│  │        │  │ Location: City, State                   │   │
│  └────────┘  │ Verified Builder ✓                      │   │
│              │ [Message] [Request Quote]               │   │
│              └─────────────────────────────────────────┘   │
│                                                             │
│  TABS: [Portfolio] [Reviews] [About] [Availability]        │
│                                                             │
│  PORTFOLIO TAB                                              │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐      │
│  │ [Image]  │ │ [Image]  │ │ [Image]  │ │ [Image]  │      │
│  │ Custom   │ │ Dining   │ │ Bedroom  │ │ Office   │      │
│  │ Table    │ │ Set      │ │ Dresser  │ │ Desk     │      │
│  │ $2,500   │ │ $4,200   │ │ $1,800   │ │ $3,100   │      │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘      │
│                                                             │
│  METRICS-BASED RATINGS                                      │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ On-Time Delivery:    ████████████░░  4.8/5.0        │   │
│  │ Price Accuracy:      ███████████░░░  4.6/5.0        │   │
│  │ Design Accuracy:     █████████████░  4.9/5.0        │   │
│  │ Communication:       ████████████░░  4.7/5.0        │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

---

## 7. ORDER TRACKING & MESSAGING (/orders/:id)
```
┌─────────────────────────────────────────────────────────────┐
│  ORDER DETAILS                                              │
│  Order #12345 - Custom Dining Table                         │
│  Status: In Progress (60% complete)                         │
│                                                             │
│  PROGRESS TIMELINE                                          │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ ✓ Order Placed      ✓ Materials    → Building       │   │
│  │                       Ordered         Process        │   │
│  │                                       (Current)      │   │
│  │                                                      │   │
│  │ ○ Quality Check    ○ Delivery      ○ Complete       │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  REAL-TIME MESSAGING (WebSocket)                            │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ Builder: Materials arrived today! Starting work...  │   │
│  │          [Photo of lumber]                 10:30 AM │   │
│  │                                                      │   │
│  │ You: Looks great! Can't wait to see progress  11:05│   │
│  │                                                      │   │
│  │ Builder: Here's the frame completed                 │   │
│  │          [Photo of table frame]             2:45 PM │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌────────────────────────────────────┐                     │
│  │ [Type message...]        [📎] [🎤] │                     │
│  └────────────────────────────────────┘                     │
│                                                             │
│  PAYMENT MILESTONES                                         │
│  ✓ Deposit (30%): $900 - Paid                               │
│  → Progress (40%): $1,200 - Due on completion               │
│  ○ Final (30%): $900 - Due on delivery                      │
└─────────────────────────────────────────────────────────────┘
```

---

## 8. BUILDER VERIFICATION (/builder-verification-apply)
```
┌─────────────────────────────────────────────────────────────┐
│  BUILDER VERIFICATION APPLICATION                           │
│                                                             │
│  PROGRESS: [███████░░░░░░░] Step 1 of 3                     │
│                                                             │
│  STEP 1: BUSINESS INFORMATION                               │
│  ┌────────────────────────────────────────────────────┐    │
│  │ Business Name: [________________]                  │    │
│  │                                                    │    │
│  │ Bio (min 50 chars): [___________________________] │    │
│  │                     [___________________________] │    │
│  │                                                    │    │
│  │ Specialties: □ Tables  □ Chairs  □ Cabinets      │    │
│  │              □ Custom  □ Restoration              │    │
│  │                                                    │    │
│  │ Location: [________________]                      │    │
│  │ ZIP Code: [_____]                                 │    │
│  └────────────────────────────────────────────────────┘    │
│                                                             │
│  [Next: Portfolio Upload]                                   │
│                                                             │
│  STEP 2: PORTFOLIO (Min 10 pieces required)                 │
│  ┌────────────────────────────────────────────────────┐    │
│  │ Upload furniture photos with descriptions          │    │
│  │ [+] [+] [+] [+] [+]                               │    │
│  │ [+] [+] [+] [+] [+]                               │    │
│  │                                                    │    │
│  │ Progress: 0/10 pieces uploaded                     │    │
│  └────────────────────────────────────────────────────┘    │
│                                                             │
│  STEP 3: REFERRALS (Min 3 required)                         │
│  ┌────────────────────────────────────────────────────┐    │
│  │ Customer Name: [________________]                  │    │
│  │ Email: [________________]                          │    │
│  │ Phone: [________________]                          │    │
│  │ Project Description: [_________________________]   │    │
│  │ [Add Referral]                                     │    │
│  │                                                    │    │
│  │ Progress: 0/3 referrals added                      │    │
│  └────────────────────────────────────────────────────┘    │
│                                                             │
│  [Submit for Review]                                        │
└─────────────────────────────────────────────────────────────┘
```

---

## 9. ADMIN CONSOLE (/admin)
```
┌─────────────────────────────────────────────────────────────┐
│  ADMIN DASHBOARD                                            │
│                                                             │
│  TABS: [Analytics] [Builders] [Verification] [Orders]      │
│                                                             │
│  ANALYTICS OVERVIEW                                         │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐       │
│  │ Total Orders │ │ Active       │ │ Revenue      │       │
│  │     847      │ │ Builders     │ │   $124,500   │       │
│  │              │ │     156      │ │              │       │
│  └──────────────┘ └──────────────┘ └──────────────┘       │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │         REVENUE CHART (Last 6 months)               │   │
│  │    │                                    ╱╲          │   │
│  │    │                          ╱╲       ╱  ╲         │   │
│  │    │                    ╱╲   ╱  ╲   ╱      ╲        │   │
│  │    │          ╱╲       ╱  ╲╱      ╲╱          ╲     │   │
│  │    │    ╱╲   ╱  ╲   ╱                            ╲  │   │
│  │    └────────────────────────────────────────────── │   │
│  │     Jan  Feb  Mar  Apr  May  Jun                   │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  BUILDER VERIFICATION QUEUE                                 │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ 🔴 Pending Review (12)                              │   │
│  │ John's Woodworks - Applied 2 days ago               │   │
│  │ [Review Application]                                │   │
│  │                                                     │   │
│  │ Sarah's Custom Furniture - Applied 5 days ago       │   │
│  │ [Review Application]                                │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

---

## 10. BUILDER DASHBOARD (/builder-dashboard)
```
┌─────────────────────────────────────────────────────────────┐
│  BUILDER DASHBOARD - Welcome, [Business Name]               │
│                                                             │
│  QUICK STATS                                                │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐       │
│  │ Active       │ │ This Month   │ │ Rating       │       │
│  │ Orders: 3    │ │ Revenue:     │ │ ★★★★★        │       │
│  │              │ │ $8,400       │ │ 4.9/5.0      │       │
│  └──────────────┘ └──────────────┘ └──────────────┘       │
│                                                             │
│  TABS: [Orders] [Messages] [Portfolio] [Business Tools]    │
│                                                             │
│  ACTIVE ORDERS                                              │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ Order #12345 - Custom Table                         │   │
│  │ Progress: 60% ████████░░░░                          │   │
│  │ Due: Dec 15, 2025                                   │   │
│  │ [Update Progress] [Message Client] [Upload Photos]  │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  BUSINESS TOOLS                                             │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐       │
│  │ Profitability│ │ Time Tracker │ │ Makerspace   │       │
│  │ Calculator   │ │              │ │ Finder       │       │
│  │ [Launch]     │ │ [Launch]     │ │ [Launch]     │       │
│  └──────────────┘ └──────────────┘ └──────────────┘       │
│                                                             │
│  MESSAGES (Real-time)                                       │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ 🔵 Sarah M. - "Question about delivery..." (2m ago) │   │
│  │ 🔵 Mike R. - "Love the progress photos!" (1h ago)   │   │
│  │ ○ Emma T. - "Thanks for the quote" (2d ago)        │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

---

## USER FLOWS

### Flow 1: Customer Requesting Custom Furniture
```
Home → Get It Built → Fill Request Form → 
AI Builder Matching → Browse Matched Builders → 
Select Builder → Message/Request Quote → 
Order Created → Real-time Tracking → 
Payment Milestones → Delivery → Review
```

### Flow 2: Customer Buying Pre-Built
```
Home → Browse Already Built → Filter/Search → 
View Portfolio Item → Contact Builder → 
Negotiate → Order → Payment → Delivery
```

### Flow 3: Customer Using Marketplace
```
Home → Marketplace → Filter Listings → 
View Listing → Message Seller → Make Offer → 
Negotiate → Purchase → Arrange Delivery
```

### Flow 4: Builder Joining Platform
```
Builder Verification Apply → Fill Application → 
Upload Portfolio (10+ pieces) → Add Referrals (3+) → 
Submit → Admin Review → Approval → 
Claim/Create Profile → Active Builder
```

### Flow 5: Builder Managing Work
```
Builder Dashboard → View New Requests → 
Send Quote → Order Accepted → 
Design Plan Creation → Material Sourcing → 
Build with Progress Updates → Photo Documentation → 
Quality Check → Delivery → Payment Collection
```

---

## KEY FEATURES INTEGRATION

### Real-time Features (WebSocket)
- Live order messaging between buyers and builders
- Instant notifications for order updates
- Real-time progress tracking
- Live collaboration on design plans

### AI-Powered Features
- **Visual Search**: Upload image to find similar furniture
- **Builder Matching**: AI analyzes request and suggests best builders
- **Auto-Quote Generation**: AI helps estimate project costs
- **Design Plan Generation**: AI creates step-by-step build plans

### Social Features
- Share designs to Instagram, TikTok, Facebook, Pinterest
- Upvote/downvote system for community engagement
- Social feed of recent builds
- Builder social media integration

### Mobile PWA
- Offline mode for browsing
- Touch gestures and mobile navigation
- Push notifications
- App-like experience
- Works on any device

### Business Tools (Builders)
- Profitability Calculator with ZIP-based predictions
- Historical Time Tracking for accurate estimates
- Makerspace Integration (65+ facilities)
- Design Plans with AI step generation
- Material cost tracking

---

## TECHNICAL STACK

**Frontend**: React + TypeScript, Tailwind CSS, shadcn/ui
**Backend**: Express.js, Node.js
**Database**: PostgreSQL (Neon)
**Auth**: Auth0
**Payments**: Stripe
**Real-time**: WebSocket
**AI**: OpenAI API
**Maps**: Google Maps API
**Storage**: Object Storage for images/files
