# Harri — Timesheet

Clocked time, manager approval, Fair Workweek (FWW) premiums, filters, and **Timecard Management** flows for testing and support.

---

## Prerequisites

| Requirement | Where |
| --- | --- |
| Logged-in session, correct **brand** (brand switcher) | [Harri navigation](../navigation/harri-employer-navigation.md) |
| Playwright MCP login pattern | `.cursor/skills/harri/auth/harri-playwright-login/SKILL.md` |

---

## How to open Timesheet

1. Use the shell: **Workforce Management** → **Timesheet** (sidebar / top bar).
2. Prefer **menu navigation** over pasting a URL unless the test or user explicitly asks for URL-based entry.

Typical shell controls:

| Control | Role |
| --- | --- |
| **Date** or **week** | Target the calendar day or work week the scenario requires (see *Honor requested dates and periods* — do not switch period silently because the requested one is empty). |
| **Day** / **Week** | **Day** = single-day list; **Week** = weekly roll-up. |
| **Status tabs** | e.g. main timecard list vs **Errors (N)**. |
| **Violations** (or similar) | Fair Workweek-related items; use when the test asks you to clear or review violations before approval. |
| **Review Final FWW** | Often a link or banner with a count, e.g. `(N/N) Review Final FWW` — opens **Final FWW** for the **last work period** (see [Review Final FWW](#review-final-fww-fair-workweek)). Primary place to assert FWW premiums after events such as **termination** with **future published** shifts. |
| **For your review** | Occasional blocking modals; if docs say to dismiss, use **Ignore** (or equivalent) so Timesheet work can continue. |

Inner strip tabs such as **Errors (N)** are summarized in [Errors tab](#errors-tab-summary); full detail in [errors-tab](./errors-tab.md).

### Overnight clocks and extension hours

In Harri, **overnight** means the clock or timecard **spans two business days** (starts on one BD, ends on the next)—not merely crossing **12:00 AM**. When adding or editing time for an “overnight” scenario, align **Clock in** / **Clock out** with that BD-based definition—see [Overnight shift (Harri terminology)](../common-knowledge/business-day-configuration.md#overnight-shift-harri-terminology).

**End time (how late clock-out may be)** depends on **brand configuration**: the same business-day settings as Schedule—especially **`close_time_extension`** and related **`open_time`** / **`close_time`** on the effective `business_day` row—define **extension hours** (how far past the nominal boundary an overnight may run). Do not assume one default “overnight ends at” time across brands. See [Overnight shift end time and extension hours (brand configuration)](../common-knowledge/business-day-configuration.md#overnight-shift-end-time-and-extension-hours-brand-configuration).

---

## Timecard management

### Day / Week list

- The grid lists **employees** and **timecard** rows for the selected **date** or **week** (labels depend on configuration).
- Use the row **⋯** (more) menu for actions on that timecard.

### View / Edit Timecard

- From the row menu: **View Timecard** or **Edit Timecard** (wording may vary by build) → opens the [timecard panel](#timecard-panel) (modal or side drawer).

### Add timecard

- Open **+ Add Timecard** (wording may vary slightly by build) when the scenario needs a new clock block for the **day** currently shown in Timesheet. The dialog title is **Add Timecard** and shows the **date** for the entry (e.g. `Apr 1, 2026`).

**Required fields** (must be set before **Create** can succeed):

| Field | Notes |
| --- | --- |
| **Employee** | Searchable dropdown; pick the employee for this timecard. |
| **Position** | Populated after **Employee**; pick the job/position (e.g. from a short list for that person). |
| **Clock in** | Time control (`hh:mm a` style). |
| **Clock out** | Time control (`hh:mm a` style). |

**Optional:** **Shift Template** (may show `--` or **No Results** if none apply), **Note (Optional)**.

For **overnight** spans, whether a given **clock out** is valid and how hours **split** across days in the grid follow the **active brand’s** BD rules—including **extension hours**—not calendar midnight alone; see [Overnight clocks and extension hours](#overnight-clocks-and-extension-hours) and [Business day configuration](../common-knowledge/business-day-configuration.md).

**Pay period boundary (PDS):** If the overnight crosses **two pay periods** (for example the **last calendar day** of the previous period and the **first day** of the current period), approved time typically **aggregates separately** on **Pay Data Sheet** for each period — including an informational banner on the **earlier** period when the product flags a shift that continues into the next period. See [Future pay periods and previous-to-current testing](../pds/PDS.md#future-pay-periods-and-previous-to-current-testing).

Actions: **Cancel** (discard) and **Create** (submit). Nested dropdowns inside the modal: do not use **Escape** to close only a list — prefer clicking the dialog title or neutral chrome (see `.cursor/skills/harri/ui/harri-ui-escape/SKILL.md`).

### Approve

- Approval is usually on the timecard **Details** flow (**Approve** / **Cancel**).
- Resolve **Warnings** first when premiums require **Confirm** (see next section).

---

## Warnings, premiums, and approval

Fair Workweek (and similar) rules can attach **premiums** or **warnings**. Before **Approve**, resolve anything that requires a manager decision.

### Timecard panel

The **timecard panel** (opened from **View Timecard** / **Edit Timecard** on a row—see **View / Edit Timecard** above—or when opening a timecard after create) has **four main tabs** along the top:

| Tab | Purpose |
| --- | --- |
| **Details** | Position, template, shift value, scheduled vs actual clock in/out, stations, tips, breaks, note; **Cancel** / **Approve** live here. |
| **Warnings** | Premiums / warnings that need **Confirm** / **Refuse** (or similar); may show a count on the tab. |
| **Clock Login Details** | Clock / login detail (mostly read-only in typical flows). |
| **Audit Log** | Change history for the timecard. |

**Flow:** Work through **Warnings** until premiums show **Resolved** / **Confirmed** (or the product equivalent) when the test requires it. If **Confirm** is only available after **Final FWW** (e.g. post-termination), complete [Review Final FWW](#review-final-fww-fair-workweek) and use **Edit** on each premium line there.

---

## Review Final FWW (Fair Workweek)

Use when the scenario needs **Final FWW** for a **last work period** (for example after **terminating** someone who had **future published** shifts).

| Topic | What to expect |
| --- | --- |
| **Entry** | From Timesheet, use **Review Final FWW** when it appears in the [toolbar](#how-to-open-timesheet). Navigates to a **Final FWW** view; URL may include `final-fww` and `week=` for the period. |
| **Scope** | Header shows the **work period** (e.g. week range). Multiple employees may appear, each with a table of premium lines. |
| **Rows** | Usually: premium type (e.g. **Adding hours** / **Subtracting hours**), **affected hours**, **premium amount**, **status** (e.g. **Confirmed** vs **Exception**). |
| **Exception → Confirmed** | **Edit** on the row → **Edit premium resolution** → **Confirm premium** (or **Select another exception** only if the test requires a specific reason) → **Save**. Success often shows a toast (e.g. penalty / premium resolution updated). |
| **Totals** | Bottom of each employee’s table: combined premium amounts for that person for the period. |

---

## Errors tab summary

The **Errors** view is a separate focus inside Timesheet: employment-type sub-tabs (**Hourly**, **Salaried**, **Weighted Shift**, etc., depending on brand), **scheduled vs actual** mismatches, **Submit** vs **archive/remove**, and **bulk** actions via row checkboxes.

- **Full detail:** [errors-tab](./errors-tab.md)
- **Seeding:** [Seeding data for Errors](#seeding-data-for-errors-tests--demos)

---

## Seeding data for Errors (tests / demos)

To get **Errors (N)** with **N ≥ 1**:

1. On **Schedule**, open a **past** day (before “today” in the product) and place or edit a **published** shift for the employee.
2. Open **Timesheet** for that **same date** and brand → **Errors**.

Typical pattern: published shift **without** matching **actual** clock times → rows such as **Missed a shift** until you **Submit** or **archive/remove** per [errors-tab](./errors-tab.md).

If **Errors (0)** and there is no qualifying mismatch for that day, that is often **expected**, not a product failure.

---

## Related

| Resource | Notes |
| --- | --- |
| [Timesheet README](./README.md) | Module index for this folder |
| [Business day configuration — Overnight shift](../common-knowledge/business-day-configuration.md#overnight-shift-harri-terminology) | BD-based meaning of “overnight” for clocks and timecards |
| [Business day — Overnight end time and extension](../common-knowledge/business-day-configuration.md#overnight-shift-end-time-and-extension-hours-brand-configuration) | Brand-configurable extension hours for how late overnight may end |
| [PDS — Future / previous-to-current pay periods](../pds/PDS.md#future-pay-periods-and-previous-to-current-testing) | How overnight across two pay periods appears on Pay Data Sheet |
| [errors-tab](./errors-tab.md) | Errors sub-tabs, grid, bulk actions |
| [Harri navigation](../navigation/harri-employer-navigation.md) | Shell / brand / menus |
| [`Testing-Agent.md`](../../../.cursor/agents/Testing-Agent.md) | Test mapping, Final FWW / termination scenarios |

---

## Automation hints

Use these when plain labels and flows are not enough for stable automation.

| Topic | Hint |
| --- | --- |
| **Add Timecard** | **Employee** → **Position** → **Clock in** / **Clock out** are required; time fields stay disabled until employee (and position, when applicable) are set. |
| **Add Timecard — employee search** | Prefer **searching by name** (first name, last name, or display name) in the **Search...** box — that path is reliable for the employee select. The same field will **not** match email substrings or full email. If needed, confirm identity in **CoreHR** first, then pick the employee in **Add Timecard** by name. |
| **Add Timecard — meal break** | Long spans can surface **Unpaid meal** rows with **Employee missed meal break.** Use **Yes** on **Confirm as dismissed?** when the scenario allows; the UI may then show **Dismissed.** before **Create** succeeds. |
| **Overnight — BD / extension** | For true **two-BD** overnights, read **`close_time_extension`** (and effective `business_day` row) for the **active brand** from settings when choosing clock times or asserting splits—see [Overnight clocks and extension hours](#overnight-clocks-and-extension-hours). |
| **Day grid — OT column** | For **View Day**, the nested table headers include **OT** (overtime duration). Assert the **OT** cell value for the row (e.g. `02:00:00` for two hours) alongside **Hours Worked**. |
| **Timesheet / Errors URL** | After switching tabs, URL often includes `tab=ERRORS` with `date`, `type=DAY` (or week), etc. |
| **Final FWW URL** | May include `/final-fww` and `week=`; assert the **week** in the header matches the scenario. |
| **Edit premium resolution** | Dialog title similar to **Edit premium resolution**; actions **Confirm premium** vs **Select another exception**, then **Save**. |
