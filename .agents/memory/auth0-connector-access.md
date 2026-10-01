---
name: Auth0 connector access limits
description: Auth0 connector authorization may be userinfo-only despite its advertised management capabilities.
---

Check the connector's live setup instructions before offering it to inspect Auth0 application settings or tenant logs.

**Why:** The advertised description included clients, users, and sessions, but the actual setup instructions specified opaque user tokens usable only for `/userinfo`. Management API calls reject that grant, even if a management scope appears to be granted.

**How to apply:** Do not propose or reconnect a userinfo-only connector for application-settings diagnostics. Do not treat Management API rejection as expired authorization. Check live capabilities again if the provider changes; otherwise use public OIDC diagnostics and secure application-credential configuration, or request non-sensitive settings information from an authorized administrator.