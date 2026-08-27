---
name: Guest order intake
description: Product rule for when customer authentication belongs in the custom-order experience
---

Customers should be able to enter the furniture request, delivery ZIP, and project details before authentication. Authentication belongs at the final submission step, immediately before the request is sent to builders.

**Why:** Requiring login at the entry point interrupts discovery and prevents customers from understanding the information needed to make a useful request.

**How to apply:** Keep order-intake pages public, preserve the draft through the authentication redirect, and enforce authentication server-side on order creation.