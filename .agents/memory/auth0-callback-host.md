---
name: Auth0 callback host
description: Auth0 state-cookie behavior across Replit preview, deployment, and custom domains
---

Auth0 login must begin on the same canonical origin used by the callback. If a user starts on a preview or custom host, redirect to the configured public origin before creating the Auth0 transaction.

**Why:** The transaction state is stored in a host-scoped cookie. A callback arriving on a different host cannot read it and express-openid-connect reports `checks.state argument is missing`.

**How to apply:** Prefer the configured public Auth0 base URL when valid, keep local placeholder URLs from overriding Replit domains, and validate relative return paths before forwarding them.