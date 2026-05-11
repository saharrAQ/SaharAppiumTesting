# Harri — employer navigation (Playwright MCP)

Single reference for **employer** shell navigation (URL from `HARRI_EMPLOYER_URL` in `.env`): brand/location switching, opening **Schedule**, **Timesheet** (clocked time, timecard approval, Errors tab — see [timesheet knowledge](../timesheet/Timesheet.md)), **Holiday / annual leave and absences** account settings (WFM: **Settings → Workforce management**; route `activeTab=ABSENCE`; UK vs Ireland menu wording — see [holiday-absence-settings](../attendance/holiday-absence-settings.md)), **Requests** (Availability, time off, absence, sickness, team requests — see attendance knowledge; **Shift trade** for manager approval of shift-trade requests — drops, swaps, pool pickups, offers, etc. — see [shift trade](../scheduling/shift-trade.md)), and opening **CoreHR** (People list). Use with `user-Playwright`; read tool schemas under `mcps/user-Playwright/tools/` before calling tools.

**Prerequisites:** Logged-in session unless noted (see auth flow / `harri-playwright-login`).

---

## Select brand / location (brand switcher)

**When to use:** Switching brands or locations (e.g. **ABS+DF**), or when the user mentions the top-left brand dropdown or brand switcher.

### Flow (brand switcher)

1. `browser_snapshot` — confirm the top banner shows the **brand/location button** (current name + chevron, e.g. a `button` whose name includes the active brand).
2. `browser_click` that **brand button** to open the panel.
3. Optional: use **Find a location** search, or **All** / **Starred** filters, if the list is long. If the **target brand or location is missing** from the list (or search finds nothing), the popup may be scoped to **Starred** only — switch the filter to **All**, then use **Find a location** / search again—the full set should include locations that are not starred.
4. In the list, each row is a **location under a hierarchy** (e.g. `Parent > BrandName`). `browser_click` the **row / radio** for the target brand (the line that shows the desired brand name).
5. Wait for navigation or UI update: `browser_wait_for` (2–3s) if needed, then `browser_snapshot`.
6. **Verify:** the top-left button label shows the **selected brand**; URL often moves under `/enterprise-dashboards/` (exact path depends on context).

### Automation notes

- Prefer the **latest snapshot** `ref` for the brand button and the chosen row; structure can change slightly between builds.
- If the wrong item is under the same parent, match the **full breadcrumb** text in the row (parent `>` child), not only the leaf name.
- **Starred vs All:** When automation or a test cannot see an expected brand, confirm the popup is set to **All** before concluding the brand is absent.
- **Find a location** search can return **no rows** even when the brand exists, make sure that **All** is selected in the location switcher.
---

## Navigate to Schedule (Workforce Management → Scheduling → Schedule)

**When to use:** Opening the schedule, daily/weekly grid, or after selecting a brand when the user wants **Schedule**.

### Flow (Schedule)

1. `browser_snapshot` — locate the left **navigation** sidebar.
2. `browser_click` the **Workforce Management** section header (expandable; often `getByTitle('Workforce Management')` or similar). If it is already expanded and **Schedule** is visible, skip to step 4.
3. After expand, `browser_snapshot` again so submenu links have current **ref** values.
4. Under the **Scheduling** group heading, `browser_click` the link **Schedule** (route `/schedule`).
5. `browser_wait_for` (2–3s) if the page is slow, then `browser_snapshot`.
6. **Verify:** URL contains `/schedule` (page title/UI indicates the schedule app).

### Sidebar structure (Schedule menu)

- **Workforce Management** (parent)
  - … other groups …
  - **Scheduling** (section label)
    - **Budgeting** → `/schedule-budgeting`
    - **Schedule** → `/schedule` ← target

Section order can vary by permissions. Use snapshot `ref` values for MCP clicks.

### Direct URLs (Schedule)

**Default:** use **brand switcher + sidebar / top bar** as above. Do **not** use `browser_navigate` or pasted URLs to jump to CoreHR, Schedule, Timesheet, or dated views **unless the user explicitly requests** URL-based navigation (e.g. “open this link”, “go to `/schedule?…`”).

**Schedule / dated days:** After Schedule is open, **prefer the in-app date or week navigator** (daily vs weekly) to move to a target day or week—see [schedule views](../scheduling/schedule-views.md) (*Date / week navigator*). Use a pasted `/schedule?…` URL only when the user or test case asks for URL-based navigation.

If they do ask, a dated daily view can look like  
`${HARRI_EMPLOYER_URL}/schedule?view=DAILY&date=YYYY-MM-DD` — still **select the correct brand first** when the shell shows **–** or the wrong brand, or you may be redirected (see *CoreHR and shell brand*).

---

## Navigate to Forecasts and Labor (generic ABS vs MCD)

**When to use:** Opening **Forecasts & Labor** (week list, labor status, **Generate Labor Forecast**), or when the test mentions **ABS** labor generation, **MCD** labor, **forecasts templates**, or **forecasts / labor projections** for a week.

**Brand routing:** The same menu entry (**Workforce Management → Forecasting → Forecasts and labor**) can land on different URLs:

| Variant | Typical URL after open | Knowledge |
| --- | --- | --- |
| **Generic ABS** | `/forecasts-and-labor` | [ABS labor flow](../labor-model/abs/forecasts-labor-abs-flow.md) |
| **MCD** | `/mcd-labor` | [MCD labor model](../labor-model/mcd-labor-model/README.md) |

Always **verify the URL** (or headings/labels consistent with the doc you are following) before assuming generic ABS vs MCD.

### Flow (Forecasts and labor)

1. `browser_snapshot` — locate the left **navigation** sidebar (open the **menu** / hamburger if the sidebar is collapsed).
2. `browser_click` the **Workforce Management** section header to expand it if needed.
3. Under the **Forecasting** group heading, `browser_click` the link **Forecasts and labor**.
4. `browser_wait_for` (2–3s) if the page is slow, then `browser_snapshot`.
5. **Verify:** URL contains `/forecasts-and-labor` (generic ABS) **or** `/mcd-labor` (MCD); main heading is typically **Forecasts & Labor** with a weekly table.

### Sidebar structure (Forecasts menu)

- **Workforce Management** (parent)
  - **Scheduling** — Budgeting, Schedule, …
  - **Forecasting** (section label)
    - **Forecasts and labor** → `/forecasts-and-labor` (ABS) **or** `/mcd-labor` (MCD) ← target
  - **Timekeeping** — Punch management, Timesheet, …

Labels and order can vary by permissions. Use snapshot `ref` values for MCP clicks.

### Direct URLs (Forecasts and labor)

If the user explicitly requests URL navigation, use the variant that matches the brand or scenario:

- **Generic ABS:** `${HARRI_EMPLOYER_URL}/forecasts-and-labor`
- **MCD:** `${HARRI_EMPLOYER_URL}/mcd-labor`

Still **select the correct brand** in the tenant switcher first when the shell shows **–** or the wrong tenant.

---

## Navigate to Timesheet (Workforce Management → Timesheet)

**When to use:** Opening **Timesheet** for clocked time, timecard **Add/View/Edit**, **Approve**, **Errors** queue, **Review Final FWW**, or other flows documented under [timesheet](../timesheet/Timesheet.md).

### Flow (Timesheet)

1. `browser_snapshot` — locate the left **navigation** sidebar.
2. `browser_click` the **Workforce Management** section header (expandable). If it is already expanded and **Timesheet** is visible, skip to step 4.
3. After expand, `browser_snapshot` again so submenu links have current **ref** values.
4. `browser_click` the link **Timesheet** (sibling area to **Scheduling**; exact grouping can vary by permissions — match the accessible tree **Timesheet** control).
5. `browser_wait_for` (2–3s) if the page is slow, then `browser_snapshot`.
6. **Verify:** the Timesheet shell loads (timecard list, **Day** / **Week**, date or week controls, status tabs such as main list vs **Errors**). URL and query params often reflect the app and selected **date** / **tab** (e.g. errors view may include `tab=ERRORS`).

Prefer the **in-app date or week** control to match the scenario — see [Timesheet — How to open](../timesheet/Timesheet.md#how-to-open-timesheet) and workspace rules on requested dates.

### Sidebar structure (Timesheet menu)

- **Workforce Management** (parent)
  - **Scheduling** (section label) — Budgeting, Schedule, …
  - **Timesheet** → target (often its own link under the same parent as Scheduling)

Labels and order can vary by permissions. Use snapshot `ref` values for MCP clicks.

### Direct URLs (Timesheet)

**Default:** use **brand switcher + sidebar** as above. Do **not** paste a Timesheet URL **unless** the test or user explicitly requests URL-based navigation.

If they do ask, query parameters often include **date**, **Day** vs **Week** (`type=DAY` or week equivalents), and **tab** (e.g. `ERRORS`). Still **select the correct brand** in the brand switcher first when the shell shows **–** or the wrong brand.

---

## Navigate to Pay Data Sheet / PDS (Workforce Management → Timekeeping → Pay data sheet)

**When to use:** Opening **Pay Data Sheet** for payroll data review, verifying approved timecard aggregation, or when the user mentions PDS, pay sheet, or payroll summary. See [PDS knowledge](../pds/PDS.md) for grid structure, errors, and employee attributes.

### Flow (Pay Data Sheet / PDS)

1. `browser_snapshot` — locate the left **navigation** sidebar.
2. `browser_click` the **Workforce Management** section header (expandable). If it is already expanded and **Pay data sheet** is visible, skip to step 4.
3. After expand, `browser_snapshot` again so submenu links have current **ref** values.
4. Under the **Timekeeping** group heading, `browser_click` the link **Pay data sheet** (route `/clock-time/pay-sheet`).
5. `browser_wait_for` (5–10s — the page is heavy and loads slowly) then `browser_snapshot` or `page.evaluate` to confirm content rendered.
6. **Verify:** URL contains `/clock-time/pay-sheet`; page title is **"Harri | Pay Data Sheet"**; UI shows the PDS grid with **Pay Period** selector, **Status** (Open/Closed), and employee rows.

### Sidebar structure (PDS menu)

- **Workforce Management** (parent)
  - **Timekeeping** (section label)
    - **Punch management** → `/punch-management`
    - **Timesheet** → `/clock-time/timesheet?tab=ALL`
    - **Pay data sheet** → `/clock-time/pay-sheet` ← target
    - **Alerts** → `/clock-time/alerts`
    - **Announcements** → `/clock-time/announcements`
    - **Feedback** → `/clock-time/feedback`

Labels and order can vary by permissions. Use snapshot `ref` values for MCP clicks.

### Direct URLs (PDS)

**Default:** use **brand switcher + sidebar** as above. Do **not** paste a PDS URL **unless** the test or user explicitly requests URL-based navigation.

If they do ask: `${HARRI_EMPLOYER_URL}/clock-time/pay-sheet` — still **select the correct brand** in the brand switcher first when the shell shows **–** or the wrong brand.

---

## Navigate to Pay Runs

**When to use:** Opening **Pay Runs** to view, export, or finalize pay periods, or when the user mentions pay runs, payroll export, or finalizing a pay period. See [Pay Runs knowledge](../payrun/payrun.md) for page structure, statuses, and finalize flow.

Pay runs are available at **two levels** — use the correct flow for the context:

### GP Level (Access Portal)

1. `browser_snapshot` — confirm the top action bar is visible (after selecting the correct GP/brand in the tenant switcher).
2. `browser_click` the **Pay runs** button in the top action bar (right side, next to **Manage permissions** and **Settings** icons).
3. `browser_wait_for` (2–3s) if the page is slow, then `browser_snapshot`.
4. **Verify:** URL contains `/access-portal/pay-runs/`; page shows the pay periods table with **Pay period**, **Frequency**, and **Actions** columns.

### Parent / Enterprise Level (Workforce Management)

1. `browser_snapshot` — locate the left **navigation** sidebar.
2. `browser_click` the **Workforce Management** section header (expandable). If it is already expanded and **Pay runs** is visible, skip to step 4.
3. After expand, `browser_snapshot` again so submenu links have current **ref** values.
4. Under the **Timekeeping** group heading, `browser_click` the link **Pay runs** (route `/clock-time/pay-runs`).
5. `browser_wait_for` (2–3s) if the page is slow, then `browser_snapshot`.
6. **Verify:** URL contains `/clock-time/pay-runs`; page shows the pay periods table.

### Sidebar structure (reference — Parent/Enterprise)

- **Workforce Management** (parent)
  - **Timekeeping** (section label)
    - **Punch management** → `/punch-management`
    - **Timesheet** → `/clock-time/timesheet`
    - **Pay data sheet** → `/clock-time/pay-sheet`
    - **Pay runs** → `/clock-time/pay-runs` ← target

Labels and order can vary by permissions. Use snapshot `ref` values for MCP clicks.

### Direct URLs (Pay Runs)

- **GP Level:** `${HARRI_EMPLOYER_URL}/access-portal/pay-runs/`
- **Parent/Enterprise Level:** `${HARRI_EMPLOYER_URL}/clock-time/pay-runs`

Still **select the correct brand** in the tenant switcher first when the shell shows **–** or the wrong tenant.

---

## Navigate to Holiday and absences settings (account / WFM)

**When to use:** Configuring **holiday / annual leave plans**, **blocked days**, **public/company holidays**, and related absence policy at **account** level (not employee **Requests → Absence**). Product detail and regional labels: [holiday-absence-settings](../attendance/holiday-absence-settings.md).

**Regional wording:** **UK-oriented** shells typically show **Holidays and absences** in the sidebar and **Holiday and Absence Settings** as the main heading, with a **Holiday** middle tab (often plus **Other Absences**). **Republic of Ireland–oriented** shells often show **Annual leave and absences**, **Annual Leave and Absence Settings**, and an **Annual Leave** middle tab. Same route: `/schedule-settings?activeTab=ABSENCE`.

**Brand context:** Prefer **Launch**ing the target brand from **My locations** (or otherwise establishing schedule/WFM shell context) before relying on this page — navigating without an active brand may redirect away from `/schedule-settings` (see [holiday-absence-settings — Route and brand context](../attendance/holiday-absence-settings.md#route-and-brand-context)). Per-employee plan assignment lives under CoreHR on **`tab=absences`** ([employee profile](../core-hr/employee-profile.md#holiday-absences-sub-tab); UK **Holiday** sub-tab, Ireland **Annual leave** sub-tab).

### Flow (Holiday / annual leave and absences settings)

1. `browser_snapshot` — confirm the intended **brand** in the switcher (not **–**); launch from **My locations** if schedule settings do not stick (see above).
2. Locate the left **navigation** sidebar (expand **Settings** if the panel is collapsed).
3. `browser_click` the **Settings** section header (gear icon + **Settings**; expandable). If **Workforce management** is already visible, skip re-clicking **Settings**.
4. `browser_snapshot` — under the **Workforce management** group heading, find the absence-settings link (**Holidays and absences** or **Annual leave and absences** — same destination: `/schedule-settings?activeTab=ABSENCE`).
5. `browser_click` that link (use the **exact label** from the snapshot for your brand).
6. `browser_wait_for` (2–3s) if the page is slow, then `browser_snapshot`.
7. **Verify:** URL contains `/schedule-settings` and typically `activeTab=ABSENCE`; main heading matches region (**Holiday and Absence Settings** vs **Annual Leave and Absence Settings**); tab row includes **General** and middle tab **Holiday** or **Annual Leave**, plus **Sickness** (and **Other Absences** on many UK builds).

### Sidebar structure (Holiday / annual leave and absences settings)

- **Settings** (parent)
  - **General** — Business details, users, permissions, etc.
  - **Talent acquisition** — …
  - **Workforce management** (section label)
    - **General WFM setup** → `/schedule-settings?activeTab=GENERAL`
    - …
    - **Holidays and absences** → `/schedule-settings?activeTab=ABSENCE` ← target (UK-oriented label)
    - **Annual leave and absences** → `/schedule-settings?activeTab=ABSENCE` ← same route (Ireland-oriented label)

Labels and order can vary by permissions and region. Use the latest snapshot for `ref` values.

### Direct URLs (Holiday / annual leave and absences settings)

If the user explicitly requests URL navigation:  
`${HARRI_EMPLOYER_URL}/schedule-settings?activeTab=ABSENCE`  
Still **establish the correct brand context** first (brand switcher + launched location when required — see *Navigating out of CoreHR and shell brand* and [holiday-absence-settings](../attendance/holiday-absence-settings.md)); otherwise the app may redirect away from schedule settings.

---

## Navigate to Requests (sidebar)

**When to use:** Opening **availability**, **time off**, **absence**, **sickness**, **team requests**, or **shift trade** from the shell, or when the user mentions the **Requests** group in the left navigation.

### Structure (reference)

Under **Requests**, the sidebar lists (order may vary by permissions):

| Link | Attendance knowledge |
| --- | --- |
| **Availability** | Yes — see [attendance — Availability](../attendance/README.md#availability) |
| **Shift trade** | **Scheduling** — end-to-end flow (approve on employer): [shift trade](../scheduling/shift-trade.md) (not attendance) |
| **Time off** | Yes — see [attendance — Time off](../attendance/README.md#time-off) |
| **Absence** | Yes — see [attendance — Absence](../attendance/README.md#absence) |
| **Sickness** | Yes — see [attendance — Sickness](../attendance/README.md#sickness) |
| **Team requests** | Yes — see [attendance — Team requests](../attendance/README.md#team-requests) |

---

## Navigate to Shift trade (Workforce Management → Requests → Shift trade)

**When to use:** Manager **approval** of shift-trade requests (**Awaiting approval**)—including **Shift Drops**, swaps, pool pickups, employee-offered shifts, etc.—or when the test mentions employer **Shift trade** / **Shift Trading Requests** (distinct from Team Live **Shift Trade**).

### Flow (Shift trade)

1. `browser_snapshot` — confirm the correct **brand** in the switcher.
2. Expand **Workforce Management** if needed, then under **Requests**, `browser_click` **Shift trade** (route `/shift-trading`; page title often **Harri | Requests**).
3. `browser_wait_for` (2–3s) if needed, then `browser_snapshot`.
4. **Verify:** URL contains `/shift-trading`; main heading is typically **Shift Trading Requests** with tabs such as **Awaiting approval**, **Approved**, **Rejected**, **Employee to employee**.

Use tabs, filters (**Request Type**, e.g. **Shift Drops**), and row actions per [shift trade](../scheduling/shift-trade.md)—wording and buttons vary by mechanism (**Dropped By** vs **Offered By**, multiple actions such as **Approve and Delete Shift** vs a single **Approve**, etc.). **Do not** use pasted URLs unless the test asks—same policy as [Navigate to Schedule](#navigate-to-schedule-workforce-management--scheduling--schedule).

---

## Navigate to CoreHR (People list)

**When to use:** Opening **CoreHR** employee directory / people list, or when the user mentions CoreHR from the app shell.

### Entry points

1. **Top navigation (icon strip)** — After **Home**, there is an **icon-only** link to `/core-hr/people-list` (same destination as CoreHR; no visible “CoreHR” text on the icon in the accessibility tree, but the route is the People list).
2. **Left sidebar** — `browser_click` the **CoreHR** link (labeled **CoreHR**, includes image + text; route `/core-hr/people-list`).

Either path is valid; the top icon is faster if the strip is visible.

### Flow (CoreHR People list)

1. `browser_snapshot` — find the **CoreHR** link in the sidebar **or** the `/core-hr/people-list` link in the top icon row.
2. `browser_click` the chosen control.
3. `browser_wait_for` (2–3s) if needed, then `browser_snapshot`.
4. **Verify:** URL contains `/core-hr/people-list`; page title is typically **Harri | CoreHR**; UI shows CoreHR shell (e.g. **All Employees**, search, **Add New Employee**, filters).

---

### Navigating out of CoreHR and shell brand (recommended order)

On **CoreHR** (`/core-hr/people-list`), the **top-left shell brand** often shows `–` (dash / unselected) **by default**, even while you work inside CoreHR. The app can still behave as if **no brand is pinned** for other modules.

**For smoother navigation** (e.g. CoreHR → Schedule or to any other destination):

1. **Select the target brand first** in the **brand switcher** (top-left **Find a location** / hierarchy list — e.g. **ABS+DF**).
2. **Then** use the **sidebar or top bar** (Workforce Management → Schedule, CoreHR icon, etc.) — **prefer this over typing or loading direct URLs** unless the user explicitly asks for URL-based navigation.

Skipping step 1 can send you to **My locations** (`/access-portal/main`), the wrong brand context (**e.g. Test GP-2.111**), or otherwise **redirect** away from the route you expect. Treat **explicit brand selection** as part of the navigation flow, not optional polish.

---

## Related

- Login: `harri-playwright-login`
- **Timesheet (after Timesheet is open):** `[knowledge/harri/timesheet/](../timesheet/README.md)` — timecard panel, warnings, Final FWW, [Errors tab](../timesheet/errors-tab.md)
- **PDS (after Pay Data Sheet is open):** `[knowledge/harri/pds/](../pds/README.md)` — grid view, errors/warnings, employee attributes
- **Pay Runs:** `[knowledge/harri/payrun/](../payrun/README.md)` — pay periods, export, finalize flow
- **Holiday / annual leave and absences (account / WFM settings):** *Navigate to Holiday and absences settings* in this file (`/schedule-settings?activeTab=ABSENCE`). Product detail: [holiday-absence-settings](../attendance/holiday-absence-settings.md). Per-employee plan assignment: CoreHR **`tab=absences`** — UK **Holiday** sub-tab / Ireland **Annual leave** sub-tab ([employee profile](../core-hr/employee-profile.md#holiday-absences-sub-tab), [Ireland subsection](../core-hr/employee-profile.md#annual-leave-ireland-sub-tab)). This is **not** the same as **Requests → Absence** in the sidebar (employee/manager requests — see attendance knowledge).
- **Requests / attendance:** `[knowledge/harri/attendance/](../attendance/README.md)` — Availability, Time off, Absence, Sickness, Team requests
- **Shift trade** (employer approvals + schedule verification): [shift trade](../scheduling/shift-trade.md) — *Navigate to Shift trade* in this file
- Scheduling tasks (after Schedule is open): `[knowledge/harri/scheduling/](../scheduling/README.md)` — build schedule, shift management, delete shift
- **Forecasts & Labor / ABS** (generic): `[knowledge/harri/labor-model/abs/forecasts-labor-abs-flow.md](../labor-model/abs/forecasts-labor-abs-flow.md)` — *Navigate to Forecasts & Labor* in this file
- **Forecasts & Labor / MCD** (`/mcd-labor`, `/mcd-labor-projections`): `[knowledge/harri/labor-model/mcd-labor-model/README.md](../labor-model/mcd-labor-model/README.md)` — same menu entry; verify URL per section above
- Cursor skill: `harri-navigation` (unified; this file is the employer procedure)
- **Employee app (Team Live):** [harri-employee-navigation](./harri-employee-navigation.md) — different shell; use `HARRI_EMPLOYEE_URL` and the same `harri-navigation` skill (open the employee knowledge doc).

