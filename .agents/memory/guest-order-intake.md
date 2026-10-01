---
name: Guest order intake
description: Product rules for single-list customer intake and final-submit authentication
---

Customers should be able to enter the furniture request, delivery ZIP, and project details before authentication. Authentication belongs at the final submission step, immediately before the request is sent to builders.

Keep intake as one editable request list with selectable items, inline item details, and item-specific completion, rather than sequential global steps.

**Why:** The user wants to add pieces and move between their photos, dimensions, and materials without stepping through a wizard.

**How to apply:** New item-detail requirements should extend the inline editors and completion indicators, not introduce global Continue/Back gates. Completion of optional details is informational, not an additional submission requirement.

**Why:** Requiring login at the entry point interrupts discovery and prevents customers from understanding the information needed to make a useful request.

**How to apply:** Keep order-intake pages public, preserve the draft through the authentication redirect, and enforce authentication server-side on order creation.

Keep restored drafts and photos persisted until successful submission, not merely until they have been read. Continued edits must survive refresh and a profile visit.

**Why:** Restoring a request is not completion; authentication or submission can still fail, and customers may inspect a maker before sending it.

**How to apply:** Serialize photo saves and delay cleanup until they finish. Browser sessionStorage and IndexedDB are origin-scoped; canonical-host login handoffs do not transfer draft data between hosts.