# Harri — employee navigation (Team Live, Playwright MCP)

Shell navigation for the **employee-facing** web app (**Team Live**). Base URL comes from `HARRI_EMPLOYEE_URL` in `.env` (see `harri-playwright-login` — **do not** append `/user/login`; login is at the base URL).

This shell is **not** the employer dashboard: there is **no** Workforce Management tree, brand switcher for enterprise locations, or CoreHR people list. Use the **employer** navigation guide ([harri-employer-navigation](./harri-employer-navigation.md)) for those.

**Prerequisites:** Logged-in **employee** session (email + password from the test run — e.g. **`light_signup`** after CoreHR/API create, or credentials the test case names). Use with `user-Playwright`; read tool schemas under `mcps/user-Playwright/tools/` before calling tools.

---

## Left navigation (reference)

After login, the primary **left sidebar** lists top-level areas (labels and order can vary by permissions):

| Area | Typical route / notes |
| --- | --- |
| **Team** | `/team` — team directory / roster |
| **CommsHub** | Communications hub (badge counts may appear) |
| **Schedule** | `/schedule` — daily / weekly schedule views |
| **Availability** | Availability management |
| **Requests** | **Shift Trade Requests** (→ `/shift-trading`), **absences**. |
| **Timesheet** | e.g. `/clock-time/timesheet` |
| **Documents** | Employee documents |
| **Settings** | Profile / app settings |

**Automation:** `browser_snapshot` to resolve current `ref` values, then `browser_click` the sidebar item by **accessible name**. If a section is collapsed, expand it before clicking a child link.

---

## Secondary strip (some pages)

On views such as **Team**, a **News Feed** / **Time Off** strip may appear under the header. Use the snapshot to target those links when the test requires them.

---

## Direct URLs (only when the user asks)

**Default:** use **sidebar** navigation as above. Do **not** use `browser_navigate` to jump between Team Live routes **unless** the user or test case explicitly requests URL-based navigation.

If they do ask, paths are under the same origin as `HARRI_EMPLOYEE_URL` (e.g. `/schedule`, `/team`, `/shift-trading` for shift trade). Still prefer **in-app** date/week controls on Schedule over constructing query strings when only the visible week/day needs to change.

---

## Related

- Login: `harri-playwright-login` (employee credentials + `HARRI_EMPLOYEE_URL`)
- **Employer shell:** [harri-employer-navigation](./harri-employer-navigation.md)
- Cursor skill: `harri-navigation` (unified; this file is the Team Live procedure)

