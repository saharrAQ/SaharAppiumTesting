# Scenario routing (intent → first docs)

Use this file **after** [`application-overview.md`](./application-overview.md) and **before** opening random topic files. It answers: *given what the test says, what do I open first?*

**Then** use that module’s **README** for the exact topic list (do **not** preload every `.md` in a folder).

**Testing-agent defaults** (account/brand, create data first): [Testing-Agent.md](../../.cursor/agents/Testing-Agent.md).

---

## Cross-cutting (most runs)

| If the test involves… | Start with… |
| --- | --- |
| **Login** | [`harri-playwright-login/SKILL.md`](../../.cursor/skills/harri/auth/harri-playwright-login/SKILL.md) |
| **Employer shell** — brand, menus, Schedule, Timesheet, CoreHR, Requests (incl. shift-trade approvals) | [`harri-employer-navigation.md`](./navigation/harri-employer-navigation.md) + [`harri-navigation/SKILL.md`](../../.cursor/skills/harri/navigation/harri-navigation/SKILL.md) · optional index: [`navigation/README.md`](./navigation/README.md) |
| **Employee shell (Team Live)** — Team, Schedule, Timesheet, Requests (`/shift-trading`, etc.) | [`harri-employee-navigation.md`](./navigation/harri-employee-navigation.md) + `harri-navigation` · login: `HARRI_EMPLOYEE_URL` + `harri-playwright-login` · **Shift trade:** [`scheduling/shift-trade.md`](./scheduling/shift-trade.md) |
| **Create employee** (prerequisite for Schedule, Timesheet, requests, Team Live, …) | **Default:** [`create-employee-api.md`](./core-hr/create-employee-api.md) + [`harri-api/SKILL.md`](../../.cursor/skills/harri/api/harri-api/SKILL.md) (token: `browser_network_requests`, `users/info`). **UI hire wizard is under test:** [`create-employee.md`](./core-hr/create-employee.md). Index: [`core-hr/README.md`](./core-hr/README.md). Do not reuse seeded/unknown employees (Testing-Agent). |
| **Same run: new hire + Team Live login** | Create (default API) → [`light-signup-team-live-password-api.md`](./core-hr/light-signup-team-live-password-api.md) (`user_id` = **`data.harri_id`**, not `data.id`) → `HARRI_EMPLOYEE_URL` + `harri-playwright-login` → `harri-employee-navigation` |
| **Nested dropdowns in modals** (avoid misusing Escape) | [`harri-ui-escape/SKILL.md`](../../.cursor/skills/harri/ui/harri-ui-escape/SKILL.md) |
| **Blocking shell modals** (“For your review”, etc.) | [`harri-dismiss-blocking-modals/SKILL.md`](../../.cursor/skills/harri/ui/harri-dismiss-blocking-modals/SKILL.md) |
| **Settings-backed prerequisite** (config not on the screen under test) | [`test-setup-via-settings.md`](./common-knowledge/test-setup-via-settings.md) → module README / topic for that scenario |

---

## By product area

Pick **one** row, open the **README** (or primary doc), then follow that file’s topic table.

| If the test involves… | First stop |
| --- | --- |
| **People list, profile, wages/tabs, holiday on profile** | [`core-hr/README.md`](./core-hr/README.md) → [`employee-profile.md`](./core-hr/employee-profile.md) (single person) or [`corehr-view.md`](./core-hr/corehr-view.md) (list / bulk) |
| **CoreHR bulk Actions** (station skills, wages/positions, termination, permanent availability, home/shared/unshare) | [`corehr-view.md`](./core-hr/corehr-view.md) · permanent availability grid detail: [`requests-management.md#availability`](./attendance/requests-management.md#availability) |
| **Scheduling** — grid, shifts, forecasted sales, costing, publish, warnings | [`scheduling/README.md`](./scheduling/README.md) · usually **create employee** first |
| **Shift trade** — offer, swap, drop, pool (Team Live) + manager approve | [`scheduling/shift-trade.md`](./scheduling/shift-trade.md) + employer/employee navigation · two tabs when needed |
| **Requests** — availability, time off, absence, sickness | [`attendance/README.md`](./attendance/README.md) → [`requests-management.md`](./attendance/requests-management.md) · holiday settings: [`holiday-absence-settings.md`](./attendance/holiday-absence-settings.md) |
| **Timesheet** — timecard, warnings, Final FWW, approvals, cost | [`timesheet/README.md`](./timesheet/README.md) · nav: **WFM → Timesheet** (`harri-employer-navigation`) · new person: **[create-employee-api](./core-hr/create-employee-api.md)** by default |
| **Punch management** | [`punch-management/README.md`](./punch-management/README.md) → [`punch-view.md`](./punch-management/punch-view.md) |
| **Labor model** — Forecasts & Labor (**ABS** `/forecasts-and-labor` vs **MCD** `/mcd-labor`, `/mcd-labor-projections`) | [`labor-model/README.md`](./labor-model/README.md) · ABS flow: [`forecasts-labor-abs-flow.md`](./labor-model/abs/forecasts-labor-abs-flow.md) · settings: [`forecasting-labor-model-settings.md`](./labor-model/abs/forecasting-labor-model-settings.md) · MCD: [`mcd-labor-model/README.md`](./labor-model/mcd-labor-model/README.md) · Schedule forecast inputs (generic ABS): [`forecasted-sales-management.md`](./scheduling/forecasted-sales-management.md) |
| **PDS** | [`pds/README.md`](./pds/README.md) → [`PDS.md`](./pds/PDS.md) · prerequisite: approved time on [Timesheet](./timesheet/Timesheet.md) |
| **Pay Runs** | [`payrun/README.md`](./payrun/README.md) → [`payrun.md`](./payrun/payrun.md) · nav: [`harri-employer-navigation#navigate-to-pay-runs`](./navigation/harri-employer-navigation.md#navigate-to-pay-runs) |

---

## Where topic tables live

Long **per-topic** lists and anchors stay in each module README (or main topic doc) — this file only routes **in**.

| Module | Open this for the topic index |
| --- | --- |
| Scheduling | [`scheduling/README.md`](./scheduling/README.md) |
| Timesheet | [`timesheet/README.md`](./timesheet/README.md) |
| Punch management | [`punch-management/README.md`](./punch-management/README.md) |
| Labor model | [`labor-model/README.md`](./labor-model/README.md) · ABS: [`abs/README.md`](./labor-model/abs/README.md) · MCD: [`mcd-labor-model/README.md`](./labor-model/mcd-labor-model/README.md) |
| Core HR | [`core-hr/README.md`](./core-hr/README.md) · bulk UI: [`corehr-view.md`](./core-hr/corehr-view.md) · single employee: [`employee-profile.md`](./core-hr/employee-profile.md) |
| PDS | [`pds/README.md`](./pds/README.md) · procedures: [`PDS.md`](./pds/PDS.md) |
| Pay Runs | [`payrun/README.md`](./payrun/README.md) · procedures: [`payrun.md`](./payrun/payrun.md) |

---

## When to update this file

Add or adjust **rows** when a new **first-stop** path is stable. Keep procedures in module folders; this file stays a **router**.

# Harri — scenario routing (read me second)

Routes **user intents** → **minimal knowledge footprint**. Expand filenames as corpus grows—keep routers honest.

| If the scenario mentions… | Open first… | Also consider |
|--------------------------|-------------|---------------|
| Team Hub kiosk home / tabs / **`Start`** / location line | **`mobile-team-hub-android.md`** §10 live hierarchy | `team-hub-test-session.mdc` |
| Team Hub kiosk / tablet PIN / Shift Start | ↑ (full doc) | ↑ |
| Location selection / kiosk paid time labeling | ↑ | Node helper `tests/teamhub-paid-time-location.test.js` |
| Employer-side attendance / punches | **`attendance.md`** (create beside this file) | `harri-navigation` skill |
| Schedule build / forecasting | **`scheduling.md`** | |
| Payroll / payruns | **`payrun.md`** | Compliance/legal sensitive—document disclaimers |

**Do not load every stub**—read only headings relevant to assertions in the scenario.
