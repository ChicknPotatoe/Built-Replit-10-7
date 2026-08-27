---
name: Mobile map rendering
description: Leaflet behavior when maps are rendered inside hidden mobile tabs or receive malformed geocoder coordinates
---

Leaflet maps should be mounted only when a mobile map tab is visible, and all geocoder/browser location values must be checked for finite coordinates before they reach Leaflet.

**Why:** Starting a fly-to animation while the map container has zero dimensions can produce `Invalid LatLng object: (NaN, NaN)` during animation frames and unmount the entire React page.

**How to apply:** For tabbed mobile layouts, conditionally mount the map on the visible tab; also guard map recentering and marker coordinates with finite-number and non-zero checks.