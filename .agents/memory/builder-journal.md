---
name: Builder journal
description: Personal build journal for builders — not tied to any order.
---

## Rule
`builder_journal` table stores builder's personal notes about techniques, materials, and lessons. Independent of any order.

## Schema
```sql
CREATE TABLE builder_journal (
  id SERIAL PRIMARY KEY,
  builder_id INTEGER NOT NULL REFERENCES builders(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  category VARCHAR(100),  -- technique | material | lesson | inspiration
  stage VARCHAR(50),      -- rough_lumber | milling | joinery | shaping | finish | assembly
  note TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

## API
- `GET /api/journal` — returns builder's own journal entries (builder auth required)
- `POST /api/journal` — creates entry `{ title, category?, stage?, note? }`

## Frontend
- 5th tab in builder-dashboard.tsx (grid-cols-5 TabsList)
- Inline create form with Select dropdowns for category and stage
- Entries displayed with color-coded category/stage badges
