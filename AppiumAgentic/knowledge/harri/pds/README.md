# PDS (Pay Data Sheet)

Payroll-facing summary of approved timesheet data — aggregated hours, rates, penalties, premiums, and differentials per employee per pay period. The grid is **highly configurable**: columns and pay attributes vary by brand and location settings.

**WFM terms:** **Pay period**, **pay type**, and **brand configuration** are used throughout. See [Application overview — Common knowledge (WFM)](../application-overview.md#common-knowledge-wfm).

**Automation (Playwright MCP)** for Harri (URL from `HARRI_EMPLOYER_URL` in `.env`) — read PDS.md during execution as you would a skill.

## Mandatory prerequisites (agents and automation)

1. **Approved timecards must exist** for the pay period under test — PDS only surfaces **approved** timesheet data. If none exist, create an employee, clock data, and approve via [Timesheet](../timesheet/Timesheet.md) first.
2. **Do not assume** which employees appear on the grid or which columns are present — the grid is dynamic. Verify the employee row for the person created in this run.

| Topic | Doc |
| --- | --- |
| **How to open PDS** (menu path); **Pay data sheets** selector (multi-type brands); **Pay period** controls; **Close period**; **Send** | [PDS](./PDS.md#how-to-open-pds) |
| **Pipeline** (CoreHR → Schedule(Optional) → Timesheet → PDS → Export) | [PDS](./PDS.md#how-pds-fits-in-the-pipeline) |
| **Grid columns** (always-present vs configurable; pay type support; Totals row) | [PDS](./PDS.md#grid--columns-are-dynamic) |
| **Pay period states** (Open / Closed) | [PDS](./PDS.md#pay-period-states) |
| **Future pay periods and previous-to-current testing** (overnight across **previous** and **current** listed periods; PDS split, informational banner, Timesheet approval) | [PDS](./PDS.md#future-pay-periods-and-previous-to-current-testing) |
| **Cross-period overnight banner** (shift extends to next pay period — informational line above grid) | [PDS](./PDS.md#cross-period-overnight-banner-on-pds) |
| **Errors** — "Resolve to Close Pay Data Sheet" (unapproved timecards, missed shifts, warnings and others) | [PDS](./PDS.md#errors--resolve-to-close-pay-data-sheet) |
| **Employee attributes** (compliance flags, payroll attributes) | [PDS](./PDS.md#employee-attributes) |
| **Automation hints** (page load, grid scroll, selectors, Edit/Edit All) | [PDS](./PDS.md#automation-hints) |

**Prerequisites:** log in and select the correct brand — see [Harri navigation](../navigation/harri-employer-navigation.md) and `.cursor/skills/harri/auth/harri-playwright-login/SKILL.md`. Ensure approved timecards exist before opening PDS — see [Timesheet](../timesheet/Timesheet.md); create prerequisite employees via [create employee — API](../core-hr/create-employee-api.md).
