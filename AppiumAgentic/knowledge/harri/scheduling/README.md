# Scheduling

Product context: views, positions, shifts, grid behaviour, and how scheduling ties to other modules.

**WFM terms:** **Business day (BD)** and **business week (BW)** are used throughout these docs (views, forecast scope, costing). Definitions and how they relate to **brand configuration** are in [Application overview — Common knowledge (WFM)](../application-overview.md#common-knowledge-wfm). **BD settings, API fields, brand id in requests, and validation for tests:** [common-knowledge/business-day-configuration](../common-knowledge/business-day-configuration.md). **Overnight shift** in Harri means a shift that **spans two business days** (BD → next BD), not merely one that crosses midnight—see [Overnight shift (Harri terminology)](../common-knowledge/business-day-configuration.md#overnight-shift-harri-terminology).

**Automation (Playwright MCP)** for Harri (URL from `HARRI_EMPLOYER_URL` in `.env`) lives here as knowledge docs—read these **during** execution the same way you would previously follow scheduling skills.

## Mandatory prerequisites (agents and automation)

Unless the **test case or user explicitly** names an existing person to use:

1. **Always create a new employee in this run** before shift or cost steps—**default:** [create employee — API](../core-hr/create-employee-api.md) (unique email, meaningful name, correct **brand** id, **position**, **pay type**, **rate**, **scheduling member** as required).
2. **Do not reuse** seeded, leftover, or conveniently named rows (including names that look like rate fixtures). **Do not assume** who is on the grid, what they earn, or row order—**verify** the row for the employee **you** created.
3. **Then** log in if needed, select the **same brand**, open **Schedule**, and ensure the grid includes the right **position** and person: use [build-schedule](./build-schedule.md) when the schedule is empty, or **Add/remove positions** on an existing schedule when the position is missing—see *Add positions when the schedule already exists* in that doc. If the position is on the grid but the person is not, use **+** on that position row—see *Add employee to a position* in the same doc—before [shift-management](./shift-management.md) (create or edit shifts).
4. **Absence / time off vs the grid:** Approved **Requests** (**Absence**, **Time off**) **do not** add an employee to the schedule; they **reflect on rows that already exist** for that week/position. The request can be created **before** the person is on the grid; **add them on Schedule when verifying** if needed. See [Schedule reflection (absences and time off)](../attendance/requests-management.md#schedule-reflection-absences-and-time-off).

Repo policy for testing agents: `.cursor/agents/Testing-Agent.md` (**Create data first — never assume existing data**). **Always create a new employee in this run** for scheduling flows is required in *Mandatory prerequisites* above unless the test names someone.

| Topic | Doc |
| --- | --- |
| **Daily vs weekly** view (page **Scheduling** + view combobox); **date / week navigator**; **Group by** / **Sort by**; **toolbar filters**; **schedule publish** (primary control may read **Publish week** / **Publish** or **Published** when already published; filtered scope; per-shift **Publish**; row menu **Publish schedule**; modal **Save & Publish** — links to [shift-management](./shift-management.md)); **position** sections and **Unassigned Shifts**; schedule **ticker** and optional **Weekly Totals** strip | [schedule-views](./schedule-views.md) |
| **Forecasted sales** (ticker & Totals; revenue modals; **Hour by hour** / **All day**; **Copy from**) | [forecasted-sales-management](./forecasted-sales-management.md) |
| **Schedule costing report** (full burden from the ticker) | [schedule-costing-report-full-burden](./schedule-costing-report-full-burden.md) |
| Schedule grid: empty **or** missing a position (**Add/remove positions** → Manage Schedule Positions); **+** on a position row → **Add employees** | [build-schedule](./build-schedule.md) |
| **Schedule copy** — toolbar **More** (⋯) → **Schedule management** panel → **Copy from** (previous day or week; **Schedule Copy**) | [build-schedule](./build-schedule.md#schedule-management--copy-from-schedule-copy) |
| **Remove unassigned employees**; **Save schedule to templates** / **Load schedule templates** | [build-schedule](./build-schedule.md#schedule-management--remove-unassigned-saveload-templates) |
| Shift management — create (timeline click / drag) or edit (click pill / right-click → **Edit**); shared modal fields | [shift-management](./shift-management.md) |
| **Warnings** (modal, shift pill, employee row, toolbar panel) | [schedule-views — Warnings](./schedule-views.md#warnings) |
| Delete shift (right-click block → **Delete**) | [shift management — Delete or remove](./shift-management.md#delete-or-remove-a-shift) |
| **Shift trade** — offer → pickup → manager **Approve** on employer **Shift trade**; verify shift on destination employee | [shift-trade](./shift-trade.md) |

**Prerequisites:** log in and open Schedule on the correct brand—see [Harri navigation](../navigation/harri-employer-navigation.md) and `.cursor/skills/harri/auth/harri-playwright-login/SKILL.md`. For almost all shift/labour tests, **create the employee first** in this run (**API** by default)—see [create-employee-api](../core-hr/create-employee-api.md) and the mandatory list above.

**Dates on Schedule:** past days are usually locked; **prefer future calendar dates** when the test case does not specify otherwise—see [schedule views — Past vs future dates (locks)](./schedule-views.md#past-vs-future-dates-locks).
