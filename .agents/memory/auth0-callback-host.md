---
name: Auth0 callback host
description: Auth0 state-cookie behavior across Replit preview, deployment, and custom domains
---

Auth0 login must begin on the same canonical origin used by the callback. If a user starts on a preview or custom host, redirect to the configured public origin before creating the Auth0 transaction.

**Why:** The transaction state is stored in a host-scoped cookie. A callback arriving on a different host cannot read it and express-openid-connect reports `checks.state argument is missing`.

**How to apply:** Prefer the configured public Auth0 base URL when valid, keep local placeholder URLs from overriding Replit domains, and validate relative return paths before forwarding them.

Hosted Auth0 sign-in must run outside the embedded preview.

**Why:** A browser reproduction showed the tenant's frame policy rejecting login inside an iframe, while the same login page loaded in a top-level tab. A blank embedded sign-in page is not evidence of a failed token exchange.

**How to apply:** Check iframe restrictions before changing OAuth configuration for blank login pages. Use Preview's New tab action or a direct app sign-in link. Keep the original request tab open; sessionStorage drafts are tab-scoped, so do not promise automatic draft transfer to a separately opened tab.