# Site-Wide Static Imagery Rights Register

Audited: December 14, 2026

This register documents static illustrative images used outside the homepage card set (homepage card imagery is tracked separately in `client/public/images/home/SOURCES.md`). User-uploaded order photos, builder portfolio uploads, and Leaflet/OpenStreetMap map assets are excluded.

## Verified Remote Stock Photos (Unsplash License)

All URLs below resolve directly on `images.unsplash.com/photo-*` (standard Unsplash License, not Unsplash+) and returned HTTP 200 (`image/jpeg`) during verification on December 14, 2026. Under the [Unsplash License](https://unsplash.com/license), these photos may be used free for commercial and non-commercial purposes without attribution required.

| Photo ID | URL | Used In | Subject / Usage | License | Verified |
| --- | --- | --- | --- | --- | --- |
| `1549497538-303791108f95` | `https://images.unsplash.com/photo-1549497538-303791108f95?auto=format&fit=crop&w=800&q=80` | `client/src/components/furniture-explorer.tsx` | Modern Live Edge Dining Table sample | Unsplash License | HTTP 200 (2026-12-14) |
| `1506439773649-6e0eb8cfb237` | `https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?auto=format&fit=crop&w=800&q=80` | `client/src/components/furniture-explorer.tsx` | Scandinavian Oak Dining Chair sample | Unsplash License | HTTP 200 (2026-12-14) |
| `1555041469-a586c61ea9bc` | `https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80` | `client/src/components/furniture-explorer.tsx`, `client/src/pages/social-demo.tsx` | Furniture sample / Rustic Coffee Table demo | Unsplash License | HTTP 200 (2026-12-14) |
| `1524484485831-a92ffc0de03f` | `https://images.unsplash.com/photo-1524484485831-a92ffc0de03f?auto=format&fit=crop&w=800&q=80` | `client/src/components/furniture-explorer.tsx` | Industrial Pendant Light sample | Unsplash License | HTTP 200 (2026-12-14) |
| `1554995207-c18c203602cb` | `https://images.unsplash.com/photo-1554995207-c18c203602cb?auto=format&fit=crop&w=800&q=80` | `client/src/components/furniture-explorer.tsx` | Traditional Oak Bookshelf sample | Unsplash License | HTTP 200 (2026-12-14) |
| `1586023492125-27b2c045efd7` | `https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80` | `client/src/pages/social-demo.tsx`, `client/src/pages/create-marketplace-listing.tsx`, `client/src/pages/marketplace-list-item.tsx`, `client/src/pages/admin/regression-testing.tsx` | Furniture demo / placeholder preview | Unsplash License | HTTP 200 (2026-12-14) |
| `1507003211169-0a1dd7228f2d` | `https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80` | `client/src/pages/social-demo.tsx` | Social demo item | Unsplash License | HTTP 200 (2026-12-14) |

## User-Supplied Local Stock Asset

| Path | Used In | Visual Check | License Note |
| --- | --- | --- | --- |
| `/attached_assets/iStock-1479649126_1753193061035.jpg` | `client/src/pages/create-order.tsx`, `client/src/pages/about.tsx`, `client/src/components/video-background.tsx` | Clean, high-resolution, no watermark | Uploaded directly to `attached_assets/` by the project owner. Retain the iStock purchase receipt on file for commercial publication. |
