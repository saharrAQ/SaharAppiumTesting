# Harri — PDS (Pay Data Sheet)

Payroll-facing summary of approved timesheet data — aggregated hours, rates, penalties, premiums, and differentials per employee per **pay period**. The grid is **highly configurable**: columns, penalty types, and pay attributes vary by brand and location settings.

---

## Prerequisites

| Requirement | Where |
| --- | --- |
| Logged-in session, correct **brand** (brand switcher) | [Harri navigation](../navigation/harri-employer-navigation.md) |
| Playwright MCP login pattern | `.cursor/skills/harri/auth/harri-playwright-login/SKILL.md` |
| Approved timecards on Timesheet | [Timesheet](../timesheet/Timesheet.md) — PDS only shows **approved** data |


---

## How to open PDS

1. Use the shell: **Workforce Management** → **Timekeeping** → **Pay data sheet**.
2. Prefer **menu navigation** over pasting a URL unless the test or user explicitly asks for URL-based entry.

Shell controls once on the page:

| Control | Role |
| --- | --- |
| **Pay data sheets** | Selector for **PDS type / paysheet** when the brand defines **more than one** type (beside **Sort by** and **Pay period**). Each paysheet filters employees by **pay type** rules from CoreHR (e.g. Hourly, Salaried, Shift-based), so rows and columns can differ for the same pay period. **If absent**, the brand has a single PDS type — **not** an error; skip selector steps in automation. |
| **Edit** (row, Actions) | **Pencil** — edit **PDS custom columns** for that employee. Row **Save** / **Cancel** commits or discards. |
| **Edit All** | **Bulk** edit the same **custom columns** for all employees. **Save** / **Cancel** replace **Edit All** above the grid until finished. |
| **Show totals** | Toggle to show/hide the aggregation **Totals** row at the bottom. |
| **Sort by** | Dropdown — e.g. **Employee First Name**. |
| **Pay Period** | Current period + status (e.g. "Mar 23 - Mar 29 (OPEN)"). Click to switch between periods. |
| **Status** | **Open** or **Closed**. Only open periods can be modified. |
| **Close period** | Locks the pay period — prevents further edits. May be **blocked** by unresolved errors (see [Errors](#errors--resolve-to-close-pay-data-sheet)). |
| **Send** | Export / send pay data to external payroll system. Availability depends on paysheet type — some allow export while **Open**, others require **Close period** first. |
| **Miscellaneous Payment** | Bottom-right corner (color-coded) — add ad-hoc payments outside timecards. |


---

## How PDS fits in the pipeline

**CoreHR** (employee + rate) → **Schedule** (only if the test case requires schedule data; skip when not needed) → **Timesheet** (actual clocks + approval) → **PDS** (aggregated payroll data) → Export / Send to payroll.

---

## Key data from CoreHR

The following fields are set in **CoreHR** and directly determine what appears on the PDS:


| CoreHR field | Where set | How it affects PDS |
| --- | --- | --- |
| **Employee** (name) | Step 1 — Basic Info | Row identifier on PDS. |
| **Position** | Step 2 — Hiring Positions | Position column; determines which rate/rules apply. |
| **Pay Type** | Step 2 — Payment (Hourly / Salaried / Shift-based) | Controls which columns appear (see [Pay type support](#pay-type-support)). |
| **Rate** (Hourly Rate / Salary) | Step 2 — Hiring Positions | Base rate for PDS calculations (Regular Hours × Rate, differentials, blended rate). |


Changing any of these in CoreHR affects how future timecards aggregate on PDS.

---

## Grid — columns are dynamic

**The PDS grid columns are not fixed.** They vary by brand, and compliance settings. Do **not** hardcode column positions or assume a specific set of columns.

### Always-present columns

Employee, Position, Regular Hours, Total Labor Cost.

### Configurable columns

Beyond the always-present columns, additional columns appear based on **brand/location configuration and settings**. These include identity fields (payroll IDs), rate columns, penalty columns, differential pay, extra pay, bonuses, leave, overtime, and break penalty — the exact set, count, and naming depend on the brand's compliance rules, payroll integration, and pay policies.

### Pay type support

Each PDS is configured to support one or more **pay types**: **Hourly**, **Salaried**, **Shift-based** — or a combination. This is configured per brand/location and determines which employees appear on the grid. Pay type is assigned to the employee in **CoreHR** (Employment Info → Pay Type).


### Totals row

When **Show totals** is enabled, a **Totals** row aggregates all employee values per column.

---

## Pay period states


| State | Meaning | What changes |
| --- | --- | --- |
| **Open** | Active period — accepts new approved timecards. | Grid is editable, **Close period** and **Send** are available. |
| **Closed** | Locked for payroll export. | No new data flows in. Reopen may be possible depending on permissions. |


---

## Future pay periods and previous-to-current testing

In some environments, the **next** pay period after the current open one (for example the period that begins the day after the current period ends) may **not** exist yet in the **Pay period** picker — **future PDS** rows are not always created or listed ahead of time.

For **testing overnight work that spans two pay periods**, you do **not** need that not-yet-created future period. Use the boundary between the **previous** pay period and the **current** pay period instead — both are usually **already available** in the dropdown (for example **Feb 10 – Mar 09** and **Mar 10 – Apr 09** when the latter is the open current period).

### Boundary dates (10th–9th style periods)

Many brands use pay periods that **roll from one day of the month to the same day next month minus one** (for example **10th → 9th**). In that pattern, the **last calendar day** of the **previous** pay period (e.g. **Mar 9** for **Feb 10 – Mar 09**) and the **first calendar day** of the **current** pay period (e.g. **Mar 10** for **Mar 10 – Apr 09**) are the natural anchor for an overnight that **splits across two PDS**. Always confirm the exact dates from the **Pay period** labels or brand configuration.

### What PDS shows when an overnight crosses two pay periods

- **Previous pay period** (the one that contains the **clock-in** day): The grid may show an **informational** message above the employee grid when an overnight **extends into the next pay period** — see [Cross-period overnight banner on PDS](#cross-period-overnight-banner-on-pds). The employee row lists **Regular hours**, **Overtime**, **Break Penalty**, and **Total Labor Cost** for work **attributed to that pay period only** — including the **first segment** of an overnight that continues past midnight into the next period.
- **Current pay period** (the one that contains the **continuation** day): The **same employee** appears again with hours and cost for the **remainder** of the overnight (typically the hours on the **first calendar day** of that pay period). **Totals** on each PDS view are **per pay period**, not a single combined total across both periods.

Figures depend on **rate**, **OT rules**, and **brand configuration** — use the grid labels on the brand under test.

### Timesheet (upstream)

1. Enter and **approve** the overnight on **Timesheet** with **Clock in** on the **last day** of the previous pay period (evening) and **Clock out** on the **first day** of the current pay period (morning), subject to business-day and extension rules — see [Overnight clocks and extension hours](../timesheet/Timesheet.md#overnight-clocks-and-extension-hours).
2. **Week** view often shows **two** day rows for the same employee with overnight indicators (e.g. **Extends over the next business day** / **Extends from the previous business day**) where the product supports those tooltips.
3. **+ Add Timecard** appears only when the brand allows it (permissions and **brand compliance**); if the control is hidden, you cannot complete this path from Timesheet until that is resolved. Weeks with **few or no** existing timecards may show a **short** employee list in **Add Timecard** — choose an employee who has an applicable **Position** for the location.
4. **Approve** every segment (both days) before asserting PDS. The shell may offer **Approve All** with a **confirmation** modal; use **Day** view on the continuation date if a row **Approve** stays disabled.

### Example (illustrative — one dev run)

Pay periods **Feb 10 – Mar 09** and **Mar 10 – Apr 09**; overnight anchored **Monday Mar 9** (**10:00 PM**) through **Tuesday Mar 10** (**9:00 AM**), with the first segment’s clock-out following brand extension behavior (e.g. **08:00 AM**). After approval, **PDS** showed **test one** / **Bartender** in the **previous** period with **08:00:00** regular, **02:00:00** OT, **$173.25** total labor, and in the **current** period with **01:00:00** regular, **$0** break penalty, **$15.75** total labor. **Do not** treat these numbers as universal — they illustrate **splitting**, not a fixed formula.

**Summary flow:**

1. Identify the **last calendar day** of the **previous** period and the **first calendar day** of the **current** period (brand pay-period calendars vary; confirm from **Pay period** labels or brand configuration).
2. Enter and approve the overnight on **Timesheet** so clocks split across those two days per business-day rules — see [Overnight clocks and extension hours](../timesheet/Timesheet.md#overnight-clocks-and-extension-hours).
3. On **PDS**, switch **Pay period** to the **previous** period and read the row for that employee; switch to the **current** period and read the **continuation** row. Column names stay brand-specific — see [Grid — columns are dynamic](#grid--columns-are-dynamic).

---

## Errors — "Resolve to Close Pay Data Sheet"

When there are unresolved issues, an **error banner** appears at the top of the grid:

> **Resolve to Close Pay Data Sheet**

This blocks the **Close period** action until all listed errors are resolved. Common causes:


| Error type | Description | How to resolve |
| --- | --- | --- |
| **Unapproved timecards** | Timecards on the Timesheet still **Pending** (not approved). | Go to **Timesheet**, approve the pending timecards. |
| **Missed shifts** | Scheduled shifts with no corresponding timecard (employee was scheduled but no clock data). | Add a timecard for the missed shift on Timesheet, or remove the scheduled shift. |
| **Timecard has unresolved warnings** | Timecards with warnings not yet Confirmed/Refused (premiums, compliance violations, etc.). | Go to **Timesheet**, open the timecard → **Warnings** tab → Confirm or Refuse each warning. |
| **Other compliance failures** | Brand-specific validation rules that block closing. | Check the error text for details — varies by brand. |


**To resolve:** Go back to the **Timesheet**, find and fix the flagged timecards, then return to PDS.

---

## Warnings

PDS may show conditional warning messages that **do not necessarily block** closing but flag data for review — e.g. general paysheet warnings (brand/compliance-specific) or absence-related warnings (unapproved absence requests overlapping with the pay period).

### Cross-period overnight banner on PDS

When the **current pay period** on PDS includes **approved** time where a **shift extends into the next pay period** (for example the **first segment** of an **overnight** whose continuation falls on the **first day** of the next pay period), the page may show an **informational** line **above** the grid column headers (below the toolbar — **Export**, **Close period**, etc.).

**Observed wording (Overnight-ENT20, dev)** — assert against **verbatim** UI text when automating:

> 1 shift extend over the next pay period, note those shifts cannot be edited once this pay period is closed

**Notes for agents:**

| Topic | Detail |
| --- | --- |
| **Intent** | Informs that at least one shift **spans** into the **next** pay period and that **those shifts** may **not be editable** after **this** pay period is **closed**. |
| **Not the same as** | **[Resolve to Close Pay Data Sheet](#errors--resolve-to-close-pay-data-sheet)** — that banner blocks **Close period** until errors are fixed; this message is **informational** and does not by itself imply the same blocking state. |
| **Copy** | Follow the product string exactly (e.g. **"extend"** as shown — do not "fix" grammar in assertions unless the product changes). |
| **When it appears** | When viewing the **earlier** of two adjacent pay periods that share a cross-period overnight (after approved time exists). |

---

## Timecard warnings (Timesheet → PDS flow)

On the Timesheet, timecards may have various warnings on the **Warnings** tab — these are related to **timecard data, clocks, and premiums** (not scheduling or compliance rules). Each warning must be **Confirmed** or **Refused** on the timecard. If unresolved, the PDS shows errors that block period closing.

---

## Employee attributes

### Employee flags

The employee avatar carries compliance flags as `data-*` attributes. The main PDS-relevant flag is `data-is-in-lactation-period` — affects break compliance rules and may surface additional break penalty columns.

### Payroll attributes

**Payroll attributes** are brand-configurable pay categories displayed as color-coded labels. They appear in the grid and in the **Miscellaneous Payment** section. The set of attributes **varies by brand**.

---

## Related


| Resource | Notes |
| --- | --- |
| [PDS README](./README.md) | Folder index |
| [Harri navigation](../navigation/harri-employer-navigation.md) | Shell / brand / menus |
| [Timesheet](../timesheet/Timesheet.md) | Upstream — approved timecards flow into PDS |
| [create-employee-api](../core-hr/create-employee-api.md) · [create-employee](../core-hr/create-employee.md) | **Default:** API create; wizard doc for hire-UI tests or UI field mapping (pay type, rate, position) |


---

## Automation hints

| Topic | Hint |
| --- | --- |
| **Page load** | Heavy legacy AngularJS page — `browser_snapshot` may time out. Use `page.evaluate(() => document.body.innerText)` instead. Load can take **10–30s** on dev. Wait for "Employee" column header text. |
| **Grid scroll** | Many columns are off-screen to the right. Use `scrollIntoView` for specific columns. |
| **Employee row** | `[automation="employeeRow_{userId}"]`. Data cells in `.col-content-row` → `.col-inner` divs. |
| **Column parsing** | Parse the header row dynamically — match target columns by name, then use the index to read cells. |
| **Error banner** | `.alert-error-container` — check `offsetHeight > 0` to see if errors are visible. |
| **Period status** | `.status-block` contains "Open" or "Closed" text. |
| **Pay Period URL** | URL is `/clock-time/pay-sheet`; period selection does not change the URL path. |
| **Cross-period overnight** | When an overnight spans two pay periods, the **earlier** period may show an informational line above the grid; see [Cross-period overnight banner on PDS](#cross-period-overnight-banner-on-pds) for **verbatim** example text and how it differs from **Resolve to Close**. |
| **Pay data sheets** | Optional — only when the brand has multiple PDS types. Role is often a **button** whose name includes `pay data sheets` and the current paysheet label; menu items are **link** rows. If absent, single-type brand. |
| **Edit / Edit All** | Custom column inputs use dynamic `name` attributes (e.g. `temp_*`). Use row + header context from the snapshot, not fixed selectors. |


