---
name: harri-auth-playwright-login
description: Employer (and optionally employee) Harri portal login patterns for Playwright MCP — brand selection, overlays.
---

# Harri auth (Playwright / browser MCP)

Before module navigation:

1. Open `$HARRI_EMPLOYER_URL` from `.env`; never interpolate guessed hosts.
2. Complete authentication with `$HARRI_EMPLOYER_EMAIL` / `$HARRI_EMPLOYER_PASSWORD`.
3. If post-login tenant/brand picker exists, choose **`HARRI_DEFAULT_BRAND`** exactly (case/format as shown in tenant).
4. Stall until shell stable (menus visible; spinners drained) before asserting feature flags.
5. Employee leg: dedicate a **second** tab/context pointing at **`HARRI_EMPLOYEE_URL`** — never cross-pollinate storage.

Document tenant-specific quirks in `knowledge/harri/` module files as you encounter them—do not bury only in chat.
