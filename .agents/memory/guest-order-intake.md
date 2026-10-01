---
name: Guest order intake
description: Product rule for when customer authentication belongs in the custom-order experience
---

Customers should be able to enter the furniture request, delivery ZIP, and project details before authentication. Authentication belongs at the final submission step, immediately before the request is sent to builders.

**Why:** Requiring login at the entry point interrupts discovery and prevents customers from understanding the information needed to make a useful request.

**How to apply:** Keep order-intake pages public, preserve the draft through the authentication redirect, and enforce authentication server-side on order creation.

Keep restored drafts and photos persisted until successful submission, not merely until they have been read. Continued edits must survive refresh and a profile visit.

**Why:** Restoring a request is not completion; authentication or submission can still fail, and customers may inspect a maker before sending it.

**How to apply:** Serialize photo saves and delay cleanup until they finish. Browser sessionStorage and IndexedDB are origin-scoped; canonical-host login handoffs do not transfer draft data between hosts.