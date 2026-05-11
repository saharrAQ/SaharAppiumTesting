# Application overview

High-level map of **Harri**: pillars, WFM concepts, and where deeper docs live under `knowledge/harri/<module>/`. This file stays **short**; procedures and UI detail belong in module files.

## What Harri is

**Hospitality-focused** platform for **workforce management** and related services for operators (restaurants, hotels, and similar).

## Product pillars

1. **Source and hire** — Recruiting lifecycle: postings, applicants, onboarding → hired.
2. **Workforce management (WFM)** — Day-to-day operations: people data, requests, planned shifts, actual time, payments, compliance. Mapped below.
3. **Employee engagement** — *(Placeholder: name surfaces and link docs when you add them.)*

## Common knowledge (WFM)

- **Business day (BD)** — Brand **opening/closing** times; one BD can **span two calendar days** (e.g. 8:00 AM Apr 1 → 8:00 AM Apr 2).
- **Business week (BW)** — **Seven** sequential BDs; **week start** is brand configuration.
- **BD configuration (agents)** — Brand settings drive **location** BDs; Schedule and Timesheet use the **same** rules; shifts and clock times should match **open / close / extension** and effective dates. **How to read API fields, brand id in requests, and validation checklist:** [common-knowledge/business-day-configuration](./common-knowledge/business-day-configuration.md). **Index of cross-cutting topic docs:** [common-knowledge/README](./common-knowledge/README.md).
- **Account brand hierarchy** — GP levels vs **Enterprise / Children**, operational vs org configuration, **location filters** when the site is Enterprise (parent): [common-knowledge/account-brand-hierarchy](./common-knowledge/account-brand-hierarchy.md).

## WFM: modules (links)


| Area | Role | Where to read |
| --- | --- | --- |
| **Shell / navigation (employer)** | Menus, brand/location, Schedule, Requests, CoreHR | [harri-employer-navigation](./navigation/harri-employer-navigation.md) |
| **Team Live (employee app)** | Employee shell: Team, Schedule, Timesheet, etc. | [harri-employee-navigation](./navigation/harri-employee-navigation.md) |
| **Core HR** | People list (filters, **Locations**; **Actions** = For bulk employees updates only), **employee profile** for single-employee edits, create employee, wages/tabs | [core-hr/README](./core-hr/README.md) |
| **Scheduling** | Grid, positions, shifts, forecasted sales, labour cost; **shift trade** on Team Live (offer, swap, drop, pool, etc.); **employer** triage/approval for trades is **Workforce Management → Requests → Shift trade** (`/shift-trading`) | [scheduling/README](./scheduling/README.md) · [shift trade](./scheduling/shift-trade.md) |
| **Attendance** | Availability, time off, absence, sickness, team requests (`Workforce Management → Requests`) | [attendance/README](./attendance/README.md) |
| **Timesheet** | Clocked time, edits, warnings, cost, approvals | [timesheet/README](./timesheet/README.md) |
| **Punch management** | Punches, devices, corrections | [punch-management/README](./punch-management/README.md) |
| **Labor model** | Forecasts & Labor: **ABS** (generic route `/forecasts-and-labor`) and **MCD** (`/mcd-labor`, `/mcd-labor-projections`) — labor generation, projections, adjustments, **forecasting & labor settings**; ties to Schedule forecasts where applicable | [labor-model/README](./labor-model/README.md) · [ABS](./labor-model/abs/README.md) · [ABS flow](./labor-model/abs/forecasts-labor-abs-flow.md) · [MCD labor model](./labor-model/mcd-labor-model/README.md) |
| **PDS** | Pay Data Sheet — payroll summary of **approved** timesheet data per **pay period**; configurable grid, period open/close, export/Send | [pds/README](./pds/README.md) |
| **Pay Runs** | Pay period export to external payroll systems; available at GP level (Access Portal) and Enterprise level (WFM menu); Staffology integration adds View/Finalize flow | [payrun/README](./payrun/README.md) |


**Scheduling** topics (quick index): [schedule-views](./scheduling/schedule-views.md) · [forecasted sales](./scheduling/forecasted-sales-management.md) · [costing report](./scheduling/schedule-costing-report-full-burden.md) · [build schedule](./scheduling/build-schedule.md) · [shifts](./scheduling/shift-management.md) · [shift trade](./scheduling/shift-trade.md) — routing: [scenario-routing](./scenario-routing.md) (by-area row; full topic list in [scheduling/README](./scheduling/README.md))

**Core HR** topics (quick index): [people list](./core-hr/corehr-view.md) (bulk **Actions**) · [employee profile](./core-hr/employee-profile.md) (single-employee edits) · [create employee — API](./core-hr/create-employee-api.md) · [create employee — UI](./core-hr/create-employee.md) — routing: [scenario-routing — topic tables](./scenario-routing.md#where-topic-tables-live)

**Attendance** deep dive: [requests-management](./attendance/requests-management.md) · holiday plans: [holiday-absence-settings](./attendance/holiday-absence-settings.md) (also from employee profile in Core HR)

**Punch management** topics (quick index): [punch-view](./punch-management/punch-view.md) (BD scope, editability, Edit punch) — routing: [scenario-routing — topic tables](./scenario-routing.md#where-topic-tables-live)

**PDS** topics (quick index): [PDS](./pds/PDS.md) (navigation, grid, pay period, errors) — routing: [scenario-routing — topic tables](./scenario-routing.md#where-topic-tables-live)

**Pay Runs** topics (quick index): [payrun](./payrun/payrun.md) (access, export, finalize, Staffology config) — routing: [scenario-routing — topic tables](./scenario-routing.md#where-topic-tables-live)

**Labor model** topics (quick index): [ABS](./labor-model/abs/README.md) · [forecasts-labor-abs-flow](./labor-model/abs/forecasts-labor-abs-flow.md) · [forecasting & labor settings](./labor-model/abs/forecasting-labor-model-settings.md) · [MCD labor model](./labor-model/mcd-labor-model/README.md) — routing: [scenario-routing — topic tables](./scenario-routing.md#where-topic-tables-live)

## Environments


| Environment | URL | Purpose |
| --- | --- | --- |
| **Development** | [dvw.harridev.com](https://dvw.harridev.com/) | WFM testing / general dev |
| **Beta** | [harribeta.com](https://harribeta.com/) | Pre-production validation |
| **Production** | [harri.com](https://harri.com/) | Live |


## Related

- **Scenario routing (intent → first docs):** [scenario-routing](./scenario-routing.md)
- **Common knowledge (cross-cutting topics, e.g. BD):** [common-knowledge/README](./common-knowledge/README.md)
- **Automation skills:** `.cursor/skills/harri/` — UI skills (login, navigation, modals) + **API skills** (general pattern: [harri-api](../../.cursor/skills/harri/api/harri-api/SKILL.md))
- **Module knowledge:** `knowledge/harri/<module>/`

---

## When you learn something new — keep this file useful

Use this when teaching the agent (or adding facts) so the **overview stays accurate** without turning into a manual.

1. **Put detail in the right place** — Module-specific: `knowledge/harri/<module>/`. **Cross-cutting** (multiple WFM areas): `knowledge/harri/common-knowledge/`. That is the **source of truth** for flows, labels, and edge cases.
2. **Touch this overview lightly** — Add a **table row**, **pillar note**, or **one-line** index link if the learning changes *where* something sits in the product or *that* a module exists. Do **not** paste long procedures here.
3. **New module or rename** — If the product gains a new area (or a folder is added), add a row to **WFM: modules** (or the right pillar) and link its `README` or main doc.
4. **Cross-cutting rules** — Facts that apply everywhere (e.g. BD/BW) stay in **Common knowledge (WFM)** or **`knowledge/harri/common-knowledge/`** for deeper shared topics; **Environments** for URLs; shell routing stays pointed at **navigation**.
5. **User asked to “remember” without persisting** — If they do not ask to update the repo, answer in chat only (see project rules for knowledge edits).

After changes, this file should still read in **under a few minutes** and remain the **map**, not the **encyclopedia**.



# Harri — application overview (agent seed)

Purpose: Orient executors **before** module-diving. Maintain short, factual bullets—deep recipes belong in **`module-*.md`** files you add beside this document.

## Surfaces today

| Surface | Typical automation stack | Env pointers |
|---------|---------------------------|---------------|
| **Employer portal** | Playwright MCP (browser), menu navigation | `.env`: `HARRI_EMPLOYER_*`, brand |
| **Employee self-service** | Second Playwright tab | `.env`: `HARRI_EMPLOYEE_URL`, creds row/case scoped |
| **Team Hub tablet** (`com.harri.hub`) | Appium MCP + optional `npm run test:teamhub-*` | ANDROID_HOME/Appium UDID |

## Architectural guardrails

- **Stateful sessions**: do not casually wipe browser storage or reinstall mobile app—see rules for explicit exceptions only.
- **Brand scoping**: most employer flows hang off the active brand picker—resolve **before** cross-module leaps.
- **Knowledge hygiene**: scenario-specific nuance feeds back into **`knowledge/harri/`** stubs (attendance.md, scheduling.md, payrun.md, …).

Next stop: **`scenario-routing.md`**.
