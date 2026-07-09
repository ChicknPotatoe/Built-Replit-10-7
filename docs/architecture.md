# Built In By For — Conceptual Architecture

## Platform Vision

Built In By For is a two-sided marketplace connecting buyers who want custom furniture with local craftspeople (builders). Think Airbnb for custom woodworking: buyers describe what they want, local builders quote it, and the platform manages the entire project lifecycle from discovery to delivery.

---

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                            │
│                                                                 │
│  Browser / PWA                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐  │
│  │  Buyer Flow  │  │ Builder Flow │  │    Admin Flow        │  │
│  │  Create Order│  │  Quote/Build │  │   Order Mgmt / Export│  │
│  │  Track Order │  │  Milestones  │  │   Feature Flags      │  │
│  │  Notifications│  │ Ready-to-Ship│  │   Analytics          │  │
│  └──────────────┘  └──────────────┘  └──────────────────────┘  │
│           │                │                     │              │
│  React + TypeScript  ·  Wouter routing  ·  TanStack Query       │
│  Radix UI / shadcn  ·  Playfair Display + Source Sans Pro       │
└───────────────────────────────┬─────────────────────────────────┘
                                │ HTTP/REST + WebSocket
┌───────────────────────────────▼─────────────────────────────────┐
│                        SERVER LAYER                             │
│                                                                 │
│  Express.js (Node / TypeScript / tsx)                           │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Authentication Middleware (Auth0 + openid-client)        │   │
│  │  isAuthenticated → req.user (DB user), req.userId (str)  │   │
│  └──────────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  REST API Routes (~5600 lines, routes.ts)                 │   │
│  │                                                           │   │
│  │  Order Lifecycle (status-machine guarded):                │   │
│  │   POST /api/orders                                        │   │
│  │   POST /api/orders/:id/quotes                             │   │
│  │   POST /api/orders/:id/accept-quote                       │   │
│  │   POST /api/orders/:id/decline-quote                      │   │
│  │   POST /api/orders/:id/start-build                        │   │
│  │   POST /api/orders/:id/milestones                         │   │
│  │   GET  /api/orders/:id/milestones                         │   │
│  │   POST /api/orders/:id/mark-ready                         │   │
│  │   POST /api/orders/:id/confirm-delivery                   │   │
│  │   POST /api/orders/:id/complete                           │   │
│  │   PATCH /api/orders/:id/production-minutes                │   │
│  │                                                           │   │
│  │  Notifications: GET/PATCH /api/buyer-notifications        │   │
│  │  Admin:   GET /api/admin/orders                           │   │
│  │           PUT /api/admin/orders/:id/status (override)     │   │
│  │           GET /api/admin/export?format=csv|json           │   │
│  │                                                           │   │
│  │  AI: /api/builder-match, /api/visual-search               │   │
│  │  Files: multer → /uploads (images, audio, milestone photos│   │
│  └──────────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  WebSocket Manager (ws) — real-time order & chat updates  │   │
│  └──────────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Storage Layer (DatabaseStorage, storage.ts)              │   │
│  │  Drizzle ORM → Neon PostgreSQL (serverless)               │   │
│  └──────────────────────────────────────────────────────────┘   │
└───────────────────────────────┬─────────────────────────────────┘
                                │ WebSocket (wss) + DB queries
┌───────────────────────────────▼─────────────────────────────────┐
│                      INFRASTRUCTURE LAYER                       │
│                                                                 │
│  ┌────────────────┐  ┌──────────────┐  ┌────────────────────┐   │
│  │  Neon Postgres │  │  Auth0 OAuth │  │  OpenAI API        │   │
│  │  (serverless)  │  │  (OIDC/JWT)  │  │  Builder match     │   │
│  │  Primary DB    │  │  Auth mgmt   │  │  Visual search     │   │
│  └────────────────┘  └──────────────┘  │  Order generation  │   │
│                                         └────────────────────┘   │
│  ┌────────────────┐  ┌──────────────┐  ┌────────────────────┐   │
│  │  Stripe API    │  │  SendGrid    │  │  Google Maps API   │   │
│  │  Payments      │  │  Email notif │  │  Builder map       │   │
│  └────────────────┘  └──────────────┘  └────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

---

## Key Design Decisions

### 1. Single-port monorepo (Vite + Express on same port 5000)
Vite serves the SPA in development; Express handles API routes. In production, Express serves the Vite-built static files from `dist/public`. This simplifies deployment and avoids CORS complexity.

### 2. Auth0 as sole auth provider
Auth0 handles all OAuth/OIDC flows. `isAuthenticated` middleware in `auth0Auth.ts` fetches the DB user by email and attaches `req.user` (full DB row) + `req.userId` (users.id — a VARCHAR matching Auth0 sub). Admin status is read from `users.isAdmin` boolean.

### 3. Drizzle ORM over raw SQL
Type-safe schema in `shared/schema.ts` is the single source of truth for both frontend TypeScript types and backend DB queries. `drizzle-kit push` syncs schema to Neon.

**Important caveat**: The live database was originally created with `users.id` as VARCHAR (Auth0 sub), but the Drizzle schema later redefined it as `serial`. The two are out-of-sync; treat `users.id` as VARCHAR in any raw SQL. The `req.userId` value is always a string.

### 4. 9-state order status machine
All status transitions are enforced server-side via `VALID_TRANSITIONS` map in routes.ts. UI never directly sets `status` — it calls named lifecycle endpoints (`/accept-quote`, `/mark-ready`, `/confirm-delivery`, etc.) which validate transitions before persisting.

Legacy statuses (`pending`, `accepted`) from old data are mapped as aliases in the transition guard so existing rows still flow correctly.

### 5. Structured parameters JSONB column
`orders.parameters` stores discrete spec inputs as JSON: `{width_in, height_in, depth_in, wood_species, finish, options[]}`. This enables commission dataset export with machine-readable specs alongside narrative descriptions.

### 6. Milestones vs order_updates
`milestones` (new) are structured builder progress posts with an optional photo, shown in the buyer-facing order-tracking timeline. `order_updates` (legacy) is the free-form message thread. Both coexist; milestones are the preferred mechanism for build progress.

### 7. Buyer notifications
`buyer_notifications` table stores in-app notifications generated automatically on every status transition. Buyers can mark them read individually or all at once. The `notifyBuyer()` helper in routes.ts is called after every lifecycle change.

---

## User Flows

### Buyer creates custom order
```
Home → Create Order form
  → Discrete spec (W×H×D, species, finish, options, budget)
  → POST /api/orders (status: submitted, parameters: JSONB)
  → Order Tracking page (polling)
```

### Builder quotes an order
```
Builder Dashboard → New Requests tab
  → Reviews submitted order
  → Expanded quote form (amount, deposit %, lead time, notes)
  → POST /api/submit-quote
  → order.status → quoted, buyer_notification created
```

### Buyer accepts quote
```
Order Tracking → Quote Received card
  → POST /api/orders/:id/accept-quote
  → quote.status → accepted, order.status → deposit_pending
```

### Builder builds and posts milestones
```
Builder Dashboard → My Orders tab → Post Update
  → FormData with title, note, optional photo
  → POST /api/orders/:id/milestones
  → buyer_notification created, photo stored in /uploads
```

### Builder marks ready, buyer confirms delivery
```
Builder: POST /api/orders/:id/mark-ready → status: ready_to_ship
Buyer: Order Tracking → Confirm Delivery → POST /api/orders/:id/confirm-delivery → status: delivered
Buyer: Mark Complete → POST /api/orders/:id/complete → status: completed
```

### Admin exports commission data
```
Admin Dashboard → Orders tab
  → Order list with status override capability
  → Export JSON / Export CSV buttons
  → GET /api/admin/export?format=csv
  → CSV includes: id, title, category, status, productionMinutes, quotedPrice, finalPrice, parameters
```

---

## Module Map

```
/shared/schema.ts         — Drizzle schema (all tables, types, insert schemas)
/server/index.ts          — Entry point, Express app setup
/server/routes.ts         — All API routes (~5600 lines)
/server/storage.ts        — DatabaseStorage class (all DB operations)
/server/auth0Auth.ts      — isAuthenticated middleware
/server/websocket.ts      — WebSocketManager (room-based)
/server/vite.ts           — Vite dev middleware (DO NOT MODIFY)

/client/src/pages/
  create-order.tsx        — Buyer order creation (discrete params + AI assist + photo)
  order-tracking.tsx      — Buyer order status (7-step timeline, quote accept, delivery confirm)
  builder-dashboard.tsx   — Builder HQ (queue, quote form, milestone post, ready-to-ship, prod-min)
  admin-dashboard.tsx     — Admin (order list, status override, CSV/JSON export)
  builders.tsx            — Builder discovery map
  home.tsx                — Landing page

/client/src/components/
  header.tsx              — Unified navigation
  message-thread.tsx      — Real-time messaging
  builder-availability-modal.tsx
  order-status.tsx
```

---

## Security Notes

- `test-login` bypass route has been removed
- All order-specific endpoints verify ownership (buyer or assigned builder) before serving/mutating
- Admin endpoints check `req.user.isAdmin === true`
- Status transitions are server-validated; clients cannot skip states
- File uploads are type-restricted and stored under `/uploads/`
