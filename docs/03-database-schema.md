# Built In By For — Database Schema Reference

> Full table-by-table reference for recreating the database.
> Database: PostgreSQL (Neon Serverless). ORM: Drizzle.
> Schema source of truth: `shared/schema.ts`

---

## Critical Notes Before You Start

1. **`users.id` is VARCHAR in the live DB**, not integer. The Drizzle schema has a known mismatch (`serial` declared, `character varying` in reality). All FK columns referencing `users.id` must be VARCHAR.
2. **`orders.id` is UUID** (auto-generated with `defaultRandom()`), not integer.
3. **`builders.id` is SERIAL integer** — builder FKs are integer.
4. All timestamps default to `NOW()` unless noted.

---

## Entity Groups

```
CORE IDENTITY          users, sessions
BUILDER                builders, portfolio_items, builder_notifications
ORDER LIFECYCLE        orders, quotes, milestones, buyer_notifications
COMMUNICATION          messages, order_updates
MARKETPLACE            marketplace_listings, marketplace_inquiries,
                       marketplace_transactions, marketplace_messages
REVIEWS & RATINGS      reviews, furniture_ratings
SOCIAL                 social_shares, social_votes, social_comments
COLLABORATIVE          collaborative_projects, project_collaborators,
                       project_decisions, project_design_board,
                       project_budget_items, project_activities
AI FEATURES            design_analyses, alternative_options, tradeoff_analyses
BUILDER TOOLS          design_plans, design_plan_steps, step_photos,
                       time_tracking, builder_queues
MAKERSPACES            makerspaces, builder_makerspaces, project_makerspaces,
                       buyer_makerspaces, piece_makerspaces,
                       makerspace_verifications
GAMIFICATION           builder_points_summary, points_transactions,
                       points_rewards, points_redemptions,
                       points_configuration
GOVERNANCE             builder_votes, builder_vote_responses,
                       vesting_schedules, builder_vesting_assignments
ADMIN                  feature_flags, admin_tasks, admin_activity_log
VERIFICATION           verification_applications, application_portfolio,
                       application_referrals
SUPPLIER               suppliers, materials, material_categories,
                       supplier_inventory, builder_materials,
                       order_materials, material_orders, material_order_items
HUBS                   built_hubs
```

---

## Core Tables

### `sessions`
Express session storage. Required for Auth0 OIDC.
```sql
sid     VARCHAR(255)  PRIMARY KEY
sess    JSONB         NOT NULL
expire  TIMESTAMP     NOT NULL
INDEX IDX_session_expire ON (expire)
```

### `users`
```sql
id                  SERIAL         PRIMARY KEY
                    -- IMPORTANT: actual DB column is VARCHAR (Auth0 sub)
email               VARCHAR(255)   UNIQUE NOT NULL
auth0_id            VARCHAR(255)   UNIQUE
first_name          VARCHAR(100)
last_name           VARCHAR(100)
profile_image_url   VARCHAR(1000)
user_type           VARCHAR(50)    NOT NULL DEFAULT 'buyer'
                    -- values: 'buyer' | 'builder' | 'supplier' | 'makerspace'
stripe_customer_id  VARCHAR(255)
is_admin            BOOLEAN        DEFAULT false
password            VARCHAR(255)   -- optional fallback
created_at          TIMESTAMP      DEFAULT NOW()
updated_at          TIMESTAMP      DEFAULT NOW()
```

---

## Builder Tables

### `builders`
```sql
id                  SERIAL         PRIMARY KEY
user_id             INTEGER        FK → users.id  NOT NULL
business_name       VARCHAR(255)
bio                 TEXT
specialties         TEXT[]
location            VARCHAR(255)   NOT NULL
zip_code            VARCHAR(20)    NOT NULL
latitude            DECIMAL(10,8)
longitude           DECIMAL(11,8)
hourly_rate         DECIMAL(12,2)
rating              DECIMAL(3,2)   DEFAULT 0
review_count        INTEGER        DEFAULT 0
maturity            VARCHAR(50)    NOT NULL DEFAULT 'Professional'
                    -- values: 'Expert' | 'Professional' | 'Amateur' | 'Hobbyist'
verified            BOOLEAN        DEFAULT false
is_active           BOOLEAN        DEFAULT true
status              VARCHAR(50)    NOT NULL DEFAULT 'identified'
                    -- values: 'identified' | 'verified' | 'pending_claim' | 'pending_new'
claimed_at          TIMESTAMP
claimed_by          VARCHAR(255)   FK → users.id
instagram_url       VARCHAR(500)
tiktok_url          VARCHAR(500)
founded_year        INTEGER
business_phone      VARCHAR(50)
business_address    VARCHAR(500)
website_url         VARCHAR(500)
additional_info     TEXT
admin_notes         TEXT
is_disabled         BOOLEAN        DEFAULT false
disabled_reason     TEXT
disabled_at         TIMESTAMP
disabled_by         INTEGER
created_at          TIMESTAMP      DEFAULT NOW()
updated_at          TIMESTAMP      DEFAULT NOW()
```

### `portfolio_items`
```sql
id          SERIAL         PRIMARY KEY
builder_id  INTEGER        FK → builders.id CASCADE NOT NULL
title       VARCHAR(255)   NOT NULL
description TEXT
image_url   VARCHAR(1000)  NOT NULL
category    VARCHAR(100)
materials   TEXT[]
price       DECIMAL(12,2)
created_at  TIMESTAMP      DEFAULT NOW()
```

### `builder_notifications`
```sql
id          SERIAL        PRIMARY KEY
builder_id  INTEGER       FK → builders.id CASCADE NOT NULL
title       VARCHAR(255)  NOT NULL
message     TEXT          NOT NULL
type        VARCHAR(50)   NOT NULL  -- 'order' | 'payment' | 'system' | 'message'
is_read     BOOLEAN       DEFAULT false
link        VARCHAR(500)
created_at  TIMESTAMP     DEFAULT NOW()
```

---

## Order Lifecycle Tables

### `orders` ⭐ Central table
```sql
id                    UUID           PRIMARY KEY DEFAULT gen_random_uuid()
buyer_id              INTEGER        FK → users.id CASCADE NOT NULL
                      -- NOTE: FK is integer in schema, but users.id is VARCHAR in reality
builder_id            INTEGER        FK → builders.id CASCADE (nullable)
title                 VARCHAR(255)   NOT NULL
description           TEXT           NOT NULL
category              VARCHAR(100)
budget                DECIMAL(12,2)
materials             TEXT[]
dimensions            TEXT           -- freeform (legacy)
parameters            JSONB          -- structured:
                      --   { widthIn, heightIn, depthIn,
                      --     woodSpecies, finish, options[], targetBudget }
image_urls            TEXT[]
status                VARCHAR(50)    NOT NULL DEFAULT 'submitted'
                      -- 9 states: draft | submitted | quoted | deposit_pending |
                      --           in_progress | ready_to_ship | delivered |
                      --           completed | cancelled
production_minutes    INTEGER        -- builder logs actual build time
quoted_price          DECIMAL(12,2)
final_price           DECIMAL(12,2)
estimated_completion  TIMESTAMP
actual_completion     TIMESTAMP
created_at            TIMESTAMP      DEFAULT NOW()
updated_at            TIMESTAMP      DEFAULT NOW()
```

### `quotes`
One quote per builder per order. Multiple builders can quote one order.
```sql
id              SERIAL         PRIMARY KEY
order_id        UUID           FK → orders.id CASCADE NOT NULL
builder_id      INTEGER        FK → builders.id CASCADE NOT NULL
amount          DECIMAL(12,2)  NOT NULL
deposit_pct     INTEGER        NOT NULL DEFAULT 50
lead_time_weeks INTEGER
notes           TEXT
status          VARCHAR(50)    NOT NULL DEFAULT 'pending'
                -- values: 'pending' | 'accepted' | 'declined'
created_at      TIMESTAMP      DEFAULT NOW()
updated_at      TIMESTAMP      DEFAULT NOW()
```

### `milestones`
Builder-posted progress updates with optional photos. Shown in buyer's order timeline.
```sql
id          SERIAL        PRIMARY KEY
order_id    UUID          FK → orders.id CASCADE NOT NULL
builder_id  INTEGER       FK → builders.id CASCADE NOT NULL
title       VARCHAR(255)  NOT NULL
note        TEXT
photo_url   VARCHAR(1000)
created_at  TIMESTAMP     DEFAULT NOW()
```

### `buyer_notifications`
Auto-created on every order status transition via `notifyBuyer()`.
```sql
id          SERIAL        PRIMARY KEY
user_id     INTEGER       FK → users.id CASCADE NOT NULL
order_id    UUID          FK → orders.id CASCADE (nullable)
title       VARCHAR(255)  NOT NULL
message     TEXT          NOT NULL
is_read     BOOLEAN       DEFAULT false
created_at  TIMESTAMP     DEFAULT NOW()
```

### `order_updates` (legacy message thread)
```sql
id          SERIAL        PRIMARY KEY
order_id    UUID          FK → orders.id CASCADE NOT NULL
sender_id   VARCHAR(255)  FK → users.id CASCADE NOT NULL
message     TEXT          NOT NULL
image_urls  TEXT[]
milestone   VARCHAR(100)  -- 'materials_ordered' | 'construction_started' | etc.
created_at  TIMESTAMP     DEFAULT NOW()
```

### `messages` (real-time chat)
```sql
id            SERIAL        PRIMARY KEY
order_id      UUID          FK → orders.id CASCADE NOT NULL
sender_id     VARCHAR(255)  FK → users.id CASCADE NOT NULL
sender_type   VARCHAR(20)   NOT NULL  -- 'buyer' | 'builder'
message_type  VARCHAR(50)   DEFAULT 'text'  -- 'text' | 'image' | 'milestone' | 'system'
content       TEXT          NOT NULL
image_url     VARCHAR(1000)
metadata      JSONB
is_read       BOOLEAN       DEFAULT false
created_at    TIMESTAMP     DEFAULT NOW()
```

---

## Reviews & Ratings

### `reviews`
```sql
id                    SERIAL        PRIMARY KEY
order_id              UUID          FK → orders.id CASCADE NOT NULL
builder_id            INTEGER       FK → builders.id CASCADE NOT NULL
buyer_id              VARCHAR(255)  FK → users.id CASCADE NOT NULL
on_time_delivery_score DECIMAL(3,2)
price_accuracy_score  DECIMAL(3,2)
design_accuracy_score DECIMAL(3,2)
communication_score   DECIMAL(3,2)
would_recommend       BOOLEAN
customer_comment      TEXT
ai_quality_score      DECIMAL(3,2)
created_at            TIMESTAMP     DEFAULT NOW()
```

---

## Marketplace Tables

### `marketplace_listings`
```sql
id            SERIAL        PRIMARY KEY
seller_id     VARCHAR(255)  FK → users.id NOT NULL
title         VARCHAR(255)  NOT NULL
description   TEXT
price         DECIMAL(12,2) NOT NULL
category      VARCHAR(100)
condition     VARCHAR(50)   -- 'new' | 'like_new' | 'good' | 'fair'
image_urls    TEXT[]
location      VARCHAR(255)
zip_code      VARCHAR(20)
latitude      DECIMAL(10,8)
longitude     DECIMAL(11,8)
status        VARCHAR(50)   DEFAULT 'active'  -- 'active' | 'sold' | 'reserved'
builder_id    INTEGER       FK → builders.id
created_at    TIMESTAMP     DEFAULT NOW()
updated_at    TIMESTAMP     DEFAULT NOW()
```

### `marketplace_inquiries`
```sql
id          SERIAL        PRIMARY KEY
listing_id  INTEGER       FK → marketplace_listings.id CASCADE NOT NULL
buyer_id    VARCHAR(255)  FK → users.id NOT NULL
message     TEXT          NOT NULL
status      VARCHAR(50)   DEFAULT 'pending'
created_at  TIMESTAMP     DEFAULT NOW()
```

---

## Social Tables

### `social_shares`
```sql
id            SERIAL        PRIMARY KEY
user_id       VARCHAR(255)  FK → users.id CASCADE NOT NULL
content_type  VARCHAR(100)  NOT NULL  -- 'portfolio_item'|'order'|'design_plan'|'builder_profile'
content_id    VARCHAR(255)  NOT NULL
platform      VARCHAR(50)   NOT NULL  -- 'instagram'|'tiktok'|'facebook'|'twitter'|'pinterest'
share_url     VARCHAR(1000)
share_text    TEXT
upvotes       INTEGER       DEFAULT 0
downvotes     INTEGER       DEFAULT 0
total_votes   INTEGER       DEFAULT 0
share_count   INTEGER       DEFAULT 1
view_count    INTEGER       DEFAULT 0
title         VARCHAR(255)  NOT NULL
description   TEXT
image_url     VARCHAR(1000)
is_public     BOOLEAN       DEFAULT true
created_at    TIMESTAMP     DEFAULT NOW()
updated_at    TIMESTAMP     DEFAULT NOW()
```

### `social_votes`
```sql
id          SERIAL        PRIMARY KEY
share_id    INTEGER       FK → social_shares.id CASCADE NOT NULL
user_id     VARCHAR(255)  FK → users.id CASCADE NOT NULL
vote_type   VARCHAR(20)   NOT NULL  -- 'upvote' | 'downvote'
created_at  TIMESTAMP     DEFAULT NOW()
updated_at  TIMESTAMP     DEFAULT NOW()
UNIQUE (share_id, user_id)
```

### `social_comments`
```sql
id                SERIAL        PRIMARY KEY
share_id          INTEGER       FK → social_shares.id CASCADE NOT NULL
user_id           VARCHAR(255)  FK → users.id CASCADE NOT NULL
parent_comment_id INTEGER       FK → social_comments.id (self-referential, nullable)
content           TEXT          NOT NULL
is_public         BOOLEAN       DEFAULT true
is_moderated      BOOLEAN       DEFAULT false
upvotes           INTEGER       DEFAULT 0
downvotes         INTEGER       DEFAULT 0
created_at        TIMESTAMP     DEFAULT NOW()
updated_at        TIMESTAMP     DEFAULT NOW()
```

---

## Builder Tools Tables

### `design_plans`
AI-generated step-by-step build plans.
```sql
id                    SERIAL        PRIMARY KEY
builder_id            INTEGER       FK → builders.id CASCADE NOT NULL
order_id              UUID          FK → orders.id CASCADE
title                 VARCHAR(255)  NOT NULL
description           TEXT
estimated_hours       DECIMAL(8,2)
total_actual_hours    DECIMAL(8,2)
status                VARCHAR(50)   DEFAULT 'draft'
                      -- 'draft' | 'in_progress' | 'completed'
estimated_completion_date  TIMESTAMP
actual_completion_date     TIMESTAMP
created_at            TIMESTAMP     DEFAULT NOW()
updated_at            TIMESTAMP     DEFAULT NOW()
```

### `design_plan_steps`
```sql
id                SERIAL        PRIMARY KEY
plan_id           INTEGER       FK → design_plans.id CASCADE NOT NULL
step_number       INTEGER       NOT NULL
title             VARCHAR(255)  NOT NULL
description       TEXT
estimated_minutes INTEGER
actual_minutes    INTEGER
status            VARCHAR(50)   DEFAULT 'pending'  -- 'pending'|'in_progress'|'completed'
notes             TEXT
created_at        TIMESTAMP     DEFAULT NOW()
updated_at        TIMESTAMP     DEFAULT NOW()
```

### `step_photos`
```sql
id          SERIAL        PRIMARY KEY
step_id     INTEGER       FK → design_plan_steps.id CASCADE NOT NULL
photo_url   VARCHAR(1000) NOT NULL
caption     TEXT
created_at  TIMESTAMP     DEFAULT NOW()
```

### `time_tracking`
```sql
id          SERIAL    PRIMARY KEY
step_id     INTEGER   FK → design_plan_steps.id CASCADE NOT NULL
start_time  TIMESTAMP NOT NULL
end_time    TIMESTAMP
minutes     INTEGER   -- computed: end_time - start_time
notes       TEXT
created_at  TIMESTAMP DEFAULT NOW()
```

### `builder_queues`
```sql
id                        SERIAL        PRIMARY KEY
builder_id                INTEGER       FK → builders.id CASCADE NOT NULL
order_id                  UUID          FK → orders.id CASCADE NOT NULL
position                  INTEGER       NOT NULL
estimated_start_date      TIMESTAMP
estimated_completion_date TIMESTAMP
estimated_hours           DECIMAL(8,2)
materials_ordered_date    TIMESTAMP
materials_received_date   TIMESTAMP
progress_percentage       INTEGER       DEFAULT 0  -- 0, 25, 50, 75, 100
created_at                TIMESTAMP     DEFAULT NOW()
updated_at                TIMESTAMP     DEFAULT NOW()
```

---

## Makerspace Tables

### `makerspaces`
65+ seeded US facilities.
```sql
id                SERIAL        PRIMARY KEY
name              VARCHAR(255)  NOT NULL
description       TEXT
address           VARCHAR(500)
city              VARCHAR(100)
state             VARCHAR(50)
zip_code          VARCHAR(20)
latitude          DECIMAL(10,8)
longitude         DECIMAL(11,8)
website           VARCHAR(500)
phone             VARCHAR(50)
email             VARCHAR(255)
monthly_rate      DECIMAL(12,2)
day_rate          DECIMAL(12,2)
equipment         TEXT[]
wood_tools        TEXT[]
cnc_machines      TEXT[]
is_verified       BOOLEAN       DEFAULT false
member_count      INTEGER       DEFAULT 0
created_at        TIMESTAMP     DEFAULT NOW()
updated_at        TIMESTAMP     DEFAULT NOW()
```

### Junction tables
```
builder_makerspaces  (builder_id, makerspace_id, membership_type, monthly_cost, ...)
project_makerspaces  (project_id / order_id, makerspace_id, usage_hours, ...)
buyer_makerspaces    (user_id VARCHAR, makerspace_id, ...)
piece_makerspaces    (portfolio_item_id, makerspace_id, ...)
```

---

## Gamification Tables

### `builder_points_summary`
```sql
id              SERIAL    PRIMARY KEY
builder_id      INTEGER   FK → builders.id UNIQUE NOT NULL
total_points    INTEGER   DEFAULT 0
tier            VARCHAR(50) DEFAULT 'bronze'  -- 'bronze'|'silver'|'gold'|'platinum'
projects_done   INTEGER   DEFAULT 0
on_time_pct     DECIMAL(5,2)
updated_at      TIMESTAMP DEFAULT NOW()
```

### `points_transactions`
```sql
id              SERIAL        PRIMARY KEY
builder_id      INTEGER       FK → builders.id NOT NULL
points          INTEGER       NOT NULL  -- positive = earn, negative = redeem
reason          VARCHAR(255)  NOT NULL
order_id        UUID          FK → orders.id (nullable)
created_at      TIMESTAMP     DEFAULT NOW()
```

---

## Admin Tables

### `feature_flags`
```sql
id          SERIAL        PRIMARY KEY
name        VARCHAR(100)  UNIQUE NOT NULL
enabled     BOOLEAN       NOT NULL DEFAULT false
description TEXT
updated_at  TIMESTAMP     DEFAULT NOW()
```

### `admin_tasks`
```sql
id            SERIAL        PRIMARY KEY
task_type     VARCHAR(100)  NOT NULL
title         VARCHAR(255)  NOT NULL
description   TEXT
priority      VARCHAR(50)   DEFAULT 'medium'
status        VARCHAR(50)   DEFAULT 'pending'
assigned_to   INTEGER
due_date      TIMESTAMP
completed_at  TIMESTAMP
metadata      JSONB
created_at    TIMESTAMP     DEFAULT NOW()
updated_at    TIMESTAMP     DEFAULT NOW()
```

---

## Verification Tables

### `verification_applications`
Builder applications for platform verification.
```sql
id                  SERIAL        PRIMARY KEY
user_id             INTEGER       FK → users.id NOT NULL
builder_id          INTEGER       FK → builders.id
business_name       VARCHAR(255)  NOT NULL
bio                 TEXT          NOT NULL
location            VARCHAR(255)  NOT NULL
zip_code            VARCHAR(20)   NOT NULL
specialties         TEXT[]
website_url         VARCHAR(500)
instagram_url       VARCHAR(500)
tiktok_url          VARCHAR(500)
founded_year        INTEGER       NOT NULL
hourly_rate         DECIMAL(12,2) NOT NULL
maturity            VARCHAR(50)   NOT NULL
status              VARCHAR(50)   NOT NULL DEFAULT 'pending'
admin_reviewer_id   INTEGER
admin_notes         TEXT
rejection_reason    TEXT
reviewed_at         TIMESTAMP
created_at          TIMESTAMP     DEFAULT NOW()
updated_at          TIMESTAMP     DEFAULT NOW()
```

### `application_portfolio`
```sql
id                  SERIAL        PRIMARY KEY
application_id      INTEGER       FK → verification_applications.id CASCADE NOT NULL
title               VARCHAR(255)  NOT NULL
description         TEXT
image_url           VARCHAR(1000) NOT NULL
category            VARCHAR(100)
materials           TEXT[]
completion_date     TIMESTAMP
approximate_price   DECIMAL(12,2)
time_to_complete    VARCHAR(100)
special_techniques  TEXT[]
created_at          TIMESTAMP     DEFAULT NOW()
```

### `application_referrals`
```sql
id                    SERIAL        PRIMARY KEY
application_id        INTEGER       FK → verification_applications.id CASCADE NOT NULL
client_name           VARCHAR(255)  NOT NULL
client_email          VARCHAR(255)  NOT NULL
client_phone          VARCHAR(50)
project_description   TEXT          NOT NULL
project_date          TIMESTAMP
verified              BOOLEAN       DEFAULT false
contact_attempted     BOOLEAN       DEFAULT false
created_at            TIMESTAMP     DEFAULT NOW()
```

---

## Supplier Tables

### Core supplier tables
```
suppliers          (id, user_id, name, description, location, website, rating)
material_categories (id, name, description)
materials          (id, category_id, name, description)
supplier_inventory  (id, supplier_id, material_id, price, unit, in_stock)
builder_materials   (id, builder_id, material_id, current_stock, unit)
order_materials     (id, order_id, material_id, quantity, estimated_cost)
material_orders     (id, order_id, builder_id, supplier_id, status, total_cost)
material_order_items (id, material_order_id, inventory_id, quantity, price_at_order)
```

---

## Entity Relationship Summary

```
users ─┬─ 1:1 ──► builders ─┬─ 1:M ──► portfolio_items
       │                     ├─ 1:M ──► quotes
       │                     ├─ 1:M ──► milestones
       │                     ├─ 1:M ──► builder_queues
       │                     ├─ 1:M ──► design_plans
       │                     └─ 1:1 ──► builder_points_summary
       │
       ├─ 1:M ──► orders ────┬─ 1:M ──► quotes
       │                     ├─ 1:M ──► milestones
       │                     ├─ 1:M ──► messages
       │                     ├─ 1:M ──► order_updates
       │                     └─ 1:M ──► buyer_notifications
       │
       ├─ 1:M ──► marketplace_listings
       ├─ 1:M ──► social_shares ──► social_votes
       │                         └─► social_comments
       └─ 1:M ──► buyer_notifications

makerspaces ─── M:M ──► builders  (via builder_makerspaces)
             ─── M:M ──► orders   (via project_makerspaces)
```
