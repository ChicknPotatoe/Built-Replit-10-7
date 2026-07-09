# Built In By For — Technical Architecture

> Complete technical reference for rebuilding or extending the platform.
> Stack: React + TypeScript frontend · Node/Express backend · PostgreSQL (Neon) · Auth0 · OpenAI · Stripe · WebSocket

---

## Stack at a Glance

| Layer | Technology |
|---|---|
| Frontend | React 18, TypeScript, Vite |
| Routing | Wouter |
| UI components | Radix UI primitives + shadcn/ui |
| Styling | Tailwind CSS |
| Server state | TanStack React Query v5 |
| Forms | React Hook Form + Zod |
| Backend | Node.js, Express, TypeScript (tsx / esbuild) |
| Database | PostgreSQL via Neon Serverless |
| ORM | Drizzle ORM |
| Auth | Auth0 (OIDC via openid-client) |
| Payments | Stripe |
| AI | OpenAI GPT-4o (text) + Vision |
| Real-time | WebSocket (ws library) |
| File uploads | Multer → `/uploads/` |
| Email | SendGrid |
| Maps | Google Maps JavaScript API + `@googlemaps/react-wrapper` |
| PWA | Service Worker + Web App Manifest |

---

## Repository Structure

```
/
├── client/                     React SPA
│   ├── src/
│   │   ├── App.tsx             Router (Wouter Switch/Route)
│   │   ├── pages/              ~50 page components
│   │   ├── components/         ~40+ shared components
│   │   │   ├── ui/             shadcn/ui primitives
│   │   │   ├── mobile/         PWA installer + bottom nav
│   │   │   ├── social/         Share / vote components
│   │   │   ├── communication/  Message thread, voice recorder
│   │   │   ├── design-plans/   Step tracker, time entry
│   │   │   └── makerspace/     Makerspace selector
│   │   ├── hooks/              useAuth, use-toast, custom hooks
│   │   └── lib/
│   │       └── queryClient.ts  TanStack Query setup + apiRequest helper
│   └── public/
│       ├── sw.js               Service worker
│       └── manifest.json       PWA manifest
├── server/
│   ├── index.ts                Express app entry, mounts routes
│   ├── routes.ts               ~5900 lines — all API endpoints
│   ├── storage.ts              DatabaseStorage class (all DB queries)
│   ├── auth0Auth.ts            isAuthenticated middleware
│   ├── websocket.ts            WebSocketManager (room-based)
│   └── vite.ts                 Vite dev middleware (DO NOT MODIFY)
├── shared/
│   └── schema.ts               Drizzle schema + Zod types (single source of truth)
├── uploads/                    User-uploaded files (images, audio, milestone photos)
├── attached_assets/            Static media served at /attached_assets/:filename
└── docs/                       These architecture documents
```

---

## Architecture Diagram

```
┌──────────────────────────────────────────────────────────────────────┐
│                         BROWSER / PWA                                │
│                                                                      │
│  React SPA (Vite)                                                    │
│  ┌────────────────┐ ┌─────────────────┐ ┌────────────────────────┐  │
│  │  Buyer Pages   │ │  Builder Pages  │ │     Admin Pages        │  │
│  │  /create-order │ │ /builder-dash.  │ │  /admin                │  │
│  │  /orders/:id   │ │ /design-plans   │ │  /admin/builders       │  │
│  │  /browse       │ │ /builder/tools  │ │  /admin/regression     │  │
│  └────────────────┘ └─────────────────┘ └────────────────────────┘  │
│                                                                      │
│  TanStack Query (cache + fetch) ◄──────────────────────────────┐    │
│  React Hook Form + Zod (validation)                             │    │
│  Wouter (client-side routing)                                   │    │
│                                                                 │    │
└─────────────────────────────────┬───────────────────────────────┘    │
                                  │ HTTP REST                          │
                                  │ WebSocket (wss)                    │
┌─────────────────────────────────▼────────────────────────────────┐   │
│                        EXPRESS SERVER (port 5000)                │   │
│                                                                  │   │
│  ┌─────────────────────────────────────────────────────────┐    │   │
│  │  auth0Auth.ts — isAuthenticated middleware               │    │   │
│  │  Validates session, attaches req.user + req.userId       │    │   │
│  │  req.userId = users.id (VARCHAR, Auth0 sub)              │    │   │
│  └─────────────────────────────────────────────────────────┘    │   │
│                                                                  │   │
│  ┌─────────────────────────────────────────────────────────┐    │   │
│  │  routes.ts (~5900 lines)                                 │    │   │
│  │                                                          │    │   │
│  │  Public:     /api/builders, /api/marketplace/listings   │    │   │
│  │  Buyer:      /api/orders (CRUD + lifecycle)              │    │   │
│  │  Builder:    /api/submit-quote, /api/orders/:id/milest.  │    │   │
│  │  Admin:      /api/admin/* (orders, export, builders)     │    │   │
│  │  AI:         /api/builder-match, /api/visual-search      │    │   │
│  │  Files:      /uploads/:filename, /attached_assets/:file  │    │   │
│  │  Auth:       /api/auth/*, /api/callback (Auth0 OIDC)     │    │   │
│  └─────────────────────────────────────────────────────────┘    │   │
│                                                                  │   │
│  ┌─────────────────────────────────────────────────────────┐    │   │
│  │  storage.ts — DatabaseStorage                            │    │   │
│  │  All DB operations go through this class                 │    │   │
│  │  Uses Drizzle ORM → shared/schema.ts types               │    │   │
│  └─────────────────────────────────────────────────────────┘    │   │
│                                                                  │   │
│  ┌─────────────────────────────────────────────────────────┐    │   │
│  │  websocket.ts — WebSocketManager                         │    │   │
│  │  Room-based: each order has a room                       │    │   │
│  │  Broadcasts: new messages, status changes, milestones    │    │   │
│  └─────────────────────────────────────────────────────────┘    │   │
└──────────────┬──────────────────────────────────────────────────┘   │
               │                                                       │
┌──────────────▼────────────────────────────────────────────────────┐ │
│                    EXTERNAL SERVICES                               │ │
│                                                                    │ │
│  ┌──────────────┐ ┌──────────────┐ ┌───────────────┐              │ │
│  │  Neon        │ │  Auth0       │ │  OpenAI       │              │ │
│  │  PostgreSQL  │ │  OAuth/OIDC  │ │  GPT-4o       │              │ │
│  │  Serverless  │ │  User mgmt   │ │  Vision API   │              │ │
│  └──────────────┘ └──────────────┘ └───────────────┘              │ │
│                                                                    │ │
│  ┌──────────────┐ ┌──────────────┐ ┌───────────────┐              │ │
│  │  Stripe      │ │  SendGrid    │ │  Google Maps  │              │ │
│  │  Payments    │ │  Email       │ │  JS API       │              │ │
│  └──────────────┘ └──────────────┘ └───────────────┘              │ │
└────────────────────────────────────────────────────────────────────┘ │
```

---

## Authentication Flow

```
1. User clicks "Log In"
2. Browser redirects to Auth0 Universal Login
3. Auth0 authenticates user, redirects to /api/callback
4. Server (auth0Auth.ts) exchanges code for tokens
5. Server looks up or creates user in users table by email
6. Session created (express-session + sessions table)
7. req.user = full DB user row
8. req.userId = users.id (VARCHAR — Auth0 sub string)

Admin access: users.isAdmin === true (set directly in DB or via admin route)
Builder access: builders table has row with userId = req.userId
```

**Important:** `users.id` in the actual database is **VARCHAR** (Auth0 sub), not integer, despite the Drizzle schema defining it as `serial`. All FK columns that reference `users.id` must be VARCHAR in raw SQL.

---

## Order Lifecycle (9-State Machine)

All transitions are validated server-side in `VALID_TRANSITIONS` map. Clients call named endpoints — they never set `status` directly.

```
draft
  └─► submitted       POST /api/orders (initial)
        └─► quoted         POST /api/submit-quote (builder)
              └─► deposit_pending  POST /api/orders/:id/accept-quote (buyer)
                    └─► in_progress    POST /api/orders/:id/start-build (admin/auto)
                          └─► ready_to_ship  POST /api/orders/:id/mark-ready (builder)
                                └─► delivered     POST /api/orders/:id/confirm-delivery (buyer)
                                      └─► completed     POST /api/orders/:id/complete (buyer)

Any pre-in_progress state → cancelled  (POST /api/orders/:id/cancel)
```

**Legacy aliases:** `pending` = `submitted`, `accepted` = `deposit_pending`

Every transition calls `notifyBuyer(orderId, buyerId, title, message)` which inserts a `buyer_notifications` row.

---

## API Endpoint Reference

### Orders
```
GET    /api/orders                  Buyer's own orders
POST   /api/orders                  Create order (buyer)
GET    /api/orders/:id              Get order (buyer or assigned builder)
PATCH  /api/orders/:id              Update draft order

POST   /api/submit-quote            Builder submits quote → order.status = quoted
POST   /api/orders/:id/accept-quote Buyer accepts → deposit_pending
POST   /api/orders/:id/decline-quote Buyer declines → back to submitted
POST   /api/orders/:id/start-build  Advance to in_progress
POST   /api/orders/:id/milestones   Builder posts progress update
GET    /api/orders/:id/milestones   Get all milestones for order
POST   /api/orders/:id/mark-ready   Builder: ready_to_ship
POST   /api/orders/:id/confirm-delivery  Buyer: delivered
POST   /api/orders/:id/complete     Buyer: completed
PATCH  /api/orders/:id/production-minutes  Log build time (minutes)
```

### Messaging
```
GET    /api/orders/:id/messages     Message thread
POST   /api/orders/:id/messages     Send message (multipart/form-data supports image)
```

### Notifications
```
GET    /api/buyer-notifications         Buyer's unread/all notifications
PATCH  /api/buyer-notifications/:id/read  Mark one read
PATCH  /api/buyer-notifications/read-all  Mark all read
```

### Builders
```
GET    /api/builders                All builders (public, filterable)
GET    /api/builders/:id            Single builder
POST   /api/builders                Create builder profile
PATCH  /api/builders/:id            Update builder profile
```

### Admin
```
GET    /api/admin/orders                    All orders
PUT    /api/admin/orders/:id/status         Override status (no transition guard)
GET    /api/admin/export?format=csv|json    Commission dataset export
GET    /api/admin/builders                  All builders with app status
PATCH  /api/admin/builders/:id/verify       Approve builder
PATCH  /api/admin/builders/:id/disable      Disable builder
```

### AI
```
POST   /api/builder-match           OpenAI: match builder to order description
POST   /api/visual-search           OpenAI Vision: analyze furniture photo
POST   /api/ai-design-analysis      Analyze design for feasibility
```

### Marketplace
```
GET    /api/marketplace/listings    All marketplace listings
POST   /api/marketplace/listings    Create listing
GET    /api/marketplace/listings/:id  Single listing
POST   /api/marketplace/inquiries   Send inquiry to seller
```

### Files
```
POST   /api/upload                  Upload image (returns URL)
POST   /api/upload-audio            Upload voice message
GET    /uploads/:filename           Serve uploaded file
GET    /attached_assets/:filename   Serve static asset (videos, images)
```

---

## Real-time WebSocket Architecture

```
WebSocketManager (server/websocket.ts)

Rooms: one per order ID
  order:{orderId} — all users watching an order join this room

Server broadcasts to room on:
  - New message posted
  - Status transition
  - Milestone posted

Client connects at: wss://[host]/?token=[sessionToken]

Payload format:
  { type: 'message' | 'status_change' | 'milestone', orderId, data }
```

---

## File Upload Handling

```
Multer configuration:
  - Destination: /uploads/
  - Filename: timestamp-random + original extension
  - Limits: 10MB per file
  - Accepted: image/jpeg, image/png, image/webp, audio/*, video/*

Endpoints:
  POST /api/upload          → single image
  POST /api/upload-audio    → voice message (audio/webm, audio/mp4)
  POST /api/orders/:id/milestones  → multipart with optional photo field

Files served at: GET /uploads/:filename
```

---

## Environment Variables Required

```
# Database
DATABASE_URL            Neon PostgreSQL connection string

# Auth
AUTH0_DOMAIN            Auth0 tenant domain
AUTH0_CLIENT_ID         Auth0 application client ID
AUTH0_CLIENT_SECRET     Auth0 application client secret
AUTH0_CALLBACK_URL      https://[host]/api/callback
SESSION_SECRET          Express session secret

# Frontend (VITE_ prefix required for client access)
VITE_AUTH0_DOMAIN       Same as AUTH0_DOMAIN
VITE_AUTH0_CLIENT_ID    Same as AUTH0_CLIENT_ID
VITE_GOOGLE_MAPS_API_KEY  Google Maps JavaScript API key
VITE_STRIPE_PUBLIC_KEY  Stripe publishable key

# Backend services
STRIPE_SECRET_KEY       Stripe secret key
OPENAI_API_KEY          OpenAI API key
SENDGRID_API_KEY        SendGrid API key
```

---

## Key Design Decisions

### 1. Single-port monorepo
Vite dev server and Express run on the same port 5000. Express serves `/api/*` routes; everything else falls through to Vite. In production, Express serves `dist/public/` static files. No CORS setup needed.

### 2. DatabaseStorage class
All database operations go through `server/storage.ts`. Routes call `storage.createOrder(...)`, never `db.insert(...)` directly. This keeps routes thin and DB logic testable.

### 3. Drizzle schema as single source of truth
`shared/schema.ts` defines all tables, and the Zod insert schemas from `createInsertSchema()` are used for request validation in routes and form validation on the frontend. The same types flow end-to-end.

### 4. `orders.parameters` JSONB column
Discrete specs (width, height, depth, wood species, finish, options) are stored as structured JSON alongside the text description. This enables CSV export with machine-readable fields for building a commission dataset.

### 5. Google Maps — all `Wrapper` components must use `libraries={['places']}`
The `@googlemaps/react-wrapper` `Wrapper` component loads the Maps script once globally. If any instance uses different `libraries`, it throws a fatal crash. Every `<Wrapper>` must include `libraries={['places']}`.

### 6. `users.id` is VARCHAR in the live database
The Drizzle schema declares `id` as `serial` (integer), but the actual Neon DB column is `character varying` (Auth0 sub). Use `as any` cast in Drizzle queries involving `users.id` FKs, and use VARCHAR in any raw SQL FK definitions.

### 7. PWA setup
Service worker registered in `App.tsx`. Manifest at `/public/manifest.json`. Bottom navigation bar (`MobileNavigation`) renders on all routes. `PWAInstaller` component shows the "Add to Home Screen" prompt.
