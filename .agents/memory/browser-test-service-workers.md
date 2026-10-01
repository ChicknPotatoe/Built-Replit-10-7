---
name: Browser test service workers
description: Request interception can be bypassed by the site's service worker during browser tests
---

Block service workers in isolated browser tests that intercept authentication handoffs or API requests.

**Why:** The site's service worker can handle navigation before Playwright routing sees it. A test intended to intercept login reached the real identity provider instead, despite a matching route handler.

**How to apply:** Use Playwright's serviceWorkers: "block" in the test context for interception-based tests. Do not disable the service worker in the actual application.