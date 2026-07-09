# Built In By For — Relational Database Schema

## Entity-Relationship Overview

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         CORE PLATFORM TABLES                            │
└─────────────────────────────────────────────────────────────────────────┘

┌────────────────────┐        ┌────────────────────────────────────────┐
│       users        │        │               builders                 │
├────────────────────┤        ├────────────────────────────────────────┤
│ id (VARCHAR PK)    │◄───────│ userId (VARCHAR FK → users.id)         │
│ email              │        │ id (SERIAL PK)                         │
│ auth0Id            │        │ businessName                           │
│ firstName          │        │ zipCode                                │
│ lastName           │        │ bio                                    │
│ profileImageUrl    │        │ skills TEXT[]                          │
│ userType           │        │ rating DECIMAL                         │
│ isAdmin BOOL       │        │ reviewCount INT                        │
│ stripeCustomerId   │        │ isVerified BOOL                        │
│ createdAt          │        │ makerspaceId (FK → makerspaces)        │
└────────────────────┘        │ hourlyRate DECIMAL                     │
                               │ projectMinimum DECIMAL                 │
                               └────────────────────────────────────────┘
                                         │1
                                         │
                    ┌────────────────────┼────────────────────┐
                    │                    │                    │
                    ▼                    ▼                    ▼
          ┌─────────────────┐  ┌──────────────────┐  ┌──────────────────┐
          │  portfolio_items │  │ builder_queues    │  │ builder_notif.   │
          ├─────────────────┤  ├──────────────────┤  ├──────────────────┤
          │ id (SERIAL PK)  │  │ id (SERIAL PK)   │  │ id (SERIAL PK)   │
          │ builderId (FK)  │  │ builderId (FK)   │  │ builderId (FK)   │
          │ title           │  │ orderId (FK)     │  │ message          │
          │ description     │  │ position INT     │  │ isRead BOOL      │
          │ imageUrl        │  │ progressPct INT  │  │ createdAt        │
          │ category        │  │ estimatedHours   │  └──────────────────┘
          └─────────────────┘  └──────────────────┘


┌─────────────────────────────────────────────────────────────────────────┐
│                      ORDER LIFECYCLE TABLES                             │
└─────────────────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────────┐
│                           orders                               │
├────────────────────────────────────────────────────────────────┤
│ id (UUID PK, default random)                                   │
│ buyerId (VARCHAR FK → users.id)                                │
│ builderId (INTEGER FK → builders.id, nullable)                 │
│ title VARCHAR                                                  │
│ description TEXT                                               │
│ category VARCHAR                                               │
│ budget DECIMAL                                                 │
│ dimensions TEXT                                                │
│ parameters JSONB   ← structured spec {width_in, height_in,    │
│                       depth_in, wood_species, finish, options} │
│ status VARCHAR ── 9-state machine:                             │
│     draft → submitted → quoted → deposit_pending →             │
│     in_progress → ready_to_ship → delivered → completed        │
│     + cancelled (from any pre-in_progress state)               │
│ quotedPrice DECIMAL                                            │
│ finalPrice DECIMAL                                             │
│ productionMinutes INT   ← builder logs actual build time       │
│ imageUrls TEXT[]                                               │
│ estimatedCompletion TIMESTAMP                                  │
│ actualCompletion TIMESTAMP                                     │
│ createdAt / updatedAt                                          │
└────────────────────────────────────────────────────────────────┘
                │
                ├─────────────────────────────────────────────────────┐
                │                                                     │
                ▼                                                     ▼
┌──────────────────────────────────┐       ┌────────────────────────────────┐
│              quotes              │       │           milestones            │
├──────────────────────────────────┤       ├────────────────────────────────┤
│ id (SERIAL PK)                   │       │ id (SERIAL PK)                 │
│ orderId (UUID FK → orders.id)    │       │ orderId (UUID FK → orders.id)  │
│ builderId (INT FK → builders.id) │       │ builderId (INT FK)             │
│ amount DECIMAL(12,2)             │       │ title VARCHAR                  │
│ depositPct INT DEFAULT 50        │       │ note TEXT (optional)           │
│ leadTimeWeeks INT (optional)     │       │ photoUrl VARCHAR (optional)    │
│ notes TEXT (optional)            │       │ createdAt                      │
│ status: pending|accepted|declined│       └────────────────────────────────┘
│ createdAt / updatedAt            │
└──────────────────────────────────┘
                │
                ▼ (when accepted)
   orders.status advances to deposit_pending


┌────────────────────────────────────────────────────────────────┐
│                      buyer_notifications                        │
├────────────────────────────────────────────────────────────────┤
│ id (SERIAL PK)                                                 │
│ userId (VARCHAR FK → users.id)                                 │
│ orderId (UUID FK → orders.id, nullable)                        │
│ title VARCHAR                                                  │
│ message TEXT                                                   │
│ isRead BOOL DEFAULT false                                      │
│ createdAt                                                      │
└────────────────────────────────────────────────────────────────┘
   ↑ created automatically on every status transition via notifyBuyer()


┌─────────────────────────────────────────────────────────────────────────┐
│                      MESSAGING & REVIEWS                                │
└─────────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────┐  ┌────────────────────────────┐
│             messages                 │  │          reviews            │
├──────────────────────────────────────┤  ├────────────────────────────┤
│ id (SERIAL PK)                       │  │ id (SERIAL PK)             │
│ orderId (UUID FK → orders.id)        │  │ orderId (UUID FK)          │
│ senderId (VARCHAR FK → users.id)     │  │ builderId (INT FK)         │
│ content TEXT                         │  │ buyerId (VARCHAR FK)       │
│ imageUrls TEXT[]                     │  │ rating INT (1–5)           │
│ audioUrl VARCHAR                     │  │ comment TEXT               │
│ createdAt                            │  │ createdAt                  │
└──────────────────────────────────────┘  └────────────────────────────┘

┌──────────────────────────────────────┐
│           order_updates              │
├──────────────────────────────────────┤
│ id (SERIAL PK)                       │
│ orderId (UUID FK)                    │
│ senderId (VARCHAR FK)                │
│ message TEXT                         │
│ milestone VARCHAR                    │
│ createdAt                            │
└──────────────────────────────────────┘


┌─────────────────────────────────────────────────────────────────────────┐
│                  MARKETPLACE & COMMUNITY                                │
└─────────────────────────────────────────────────────────────────────────┘

┌────────────────────────┐   ┌──────────────────────┐   ┌──────────────────┐
│  marketplace_listings  │   │   furniture_ratings   │   │   built_hubs     │
├────────────────────────┤   ├──────────────────────┤   ├──────────────────┤
│ id (SERIAL PK)         │   │ id (SERIAL PK)        │   │ id (SERIAL PK)   │
│ sellerId (VARCHAR FK)  │   │ builderId (INT FK)    │   │ name             │
│ title, description     │   │ furnitureType         │   │ city, state      │
│ price DECIMAL          │   │ rating DECIMAL        │   │ address          │
│ category               │   │ totalProjects INT     │   │ equipment TEXT[] │
│ imageUrls TEXT[]       │   │ updatedAt             │   │ memberCount INT  │
│ status                 │   └──────────────────────┘   └──────────────────┘
│ zipCode                │
│ createdAt              │
└────────────────────────┘


┌─────────────────────────────────────────────────────────────────────────┐
│                    ADMIN & SYSTEM TABLES                                │
└─────────────────────────────────────────────────────────────────────────┘

feature_flags     (id, name, enabled, description, updatedAt)
admin_tasks       (id, taskType, title, priority, status, dueDate, ...)
admin_activity_log(id, eventType, userId, orderId, metadata, createdAt)
builder_applications (verification documents, portfolio, referrals)
vesting_schedules + builder_vesting_assignments (equity program)
builder_points_summary + points_transactions (gamification)
sessions          (Express session storage)
```

## Key Relationships

| FK Column | References | Cardinality |
|---|---|---|
| builders.userId | users.id | 1:1 |
| orders.buyerId | users.id | M:1 |
| orders.builderId | builders.id | M:1 (nullable) |
| quotes.orderId | orders.id | M:1 |
| quotes.builderId | builders.id | M:1 |
| milestones.orderId | orders.id | M:1 |
| milestones.builderId | builders.id | M:1 |
| buyer_notifications.userId | users.id | M:1 |
| buyer_notifications.orderId | orders.id | M:1 (nullable) |
| messages.orderId | orders.id | M:1 |
| reviews.builderId | builders.id | M:1 |
| portfolio_items.builderId | builders.id | M:1 |

## Order Status Machine

```
                    ┌─────────┐
                    │  draft  │
                    └────┬────┘
                         │ buyer submits
                         ▼
                   ┌───────────┐
                   │ submitted │ ◄── (legacy: pending)
                   └─────┬─────┘
                         │ builder quotes
                         ▼
                    ┌────────┐
                    │ quoted │
                    └───┬────┘
                        │ buyer accepts
                        ▼
              ┌─────────────────┐
              │ deposit_pending │ ◄── (legacy: accepted)
              └────────┬────────┘
                       │ deposit confirmed
                       ▼
                ┌─────────────┐
                │ in_progress │
                └──────┬──────┘
                       │ builder marks ready
                       ▼
               ┌──────────────┐
               │ ready_to_ship│
               └──────┬───────┘
                      │ buyer confirms delivery
                      ▼
                 ┌──────────┐
                 │ delivered│
                 └─────┬────┘
                       │ buyer marks complete
                       ▼
                 ┌──────────┐
                 │ completed│
                 └──────────┘

  Any pre-in_progress state can → cancelled
```
