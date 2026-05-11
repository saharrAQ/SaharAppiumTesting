# Harri — build schedule (Playwright MCP)

This doc covers **getting positions onto the schedule grid**, **adding only the employees you need** via **+** on the position row ([Add employee to a position](#add-employee-to-a-position)), the **empty-schedule** path (**Build schedule from scratch**), and **adding or adjusting positions** when the schedule **already exists** (**Add/remove positions** → **Manage Schedule Positions**). Use **Manage Schedule Positions** to choose which **roles** appear; use the **Add employees** panel to attach **specific people**—see [Default: avoid “Add all employees”](#default-avoid-add-all-employees).

## Default: avoid “Add all employees”

**Agents and automation should not** enable **Add all employees for the selected positions** in **Manage Schedule Positions** unless the **user or test case explicitly** requires every eligible person for those roles on the grid.

- **Prefer:** Leave that checkbox **unchecked**, **Save** the position selection, then add only who the scenario needs using [Add employee to a position](#add-employee-to-a-position) (**+** on the position header → pick the person).
- **Why:** Bulk add floods the grid with unrelated rows, slows the UI, and makes **row targeting** and verification harder—especially when the test only cares about one CoreHR-created employee.

If a run **must** use bulk add (explicit requirement), see the quirks table under [Critical UI quirks](#critical-ui-quirks-saves-retries) for the checkbox and dropdown stacking issues.

## Prerequisites

- **MCP server**: `user-Playwright` (read tool schemas under `mcps/user-Playwright/tools/` before calling).
- **Session**: Logged in (see `.cursor/skills/harri/auth/harri-playwright-login/SKILL.md`), correct **brand** selected — see [Harri navigation](../navigation/harri-employer-navigation.md) and the navigation skill.
- **Route**: On **Schedule** in daily view (URL is typically `/schedule`) — open via **brand + menu** per navigation knowledge; avoid `browser_navigate` to URLs unless the user asks.
- **Employee first (tests):** For automation, **create the employee** in this run before relying on the grid—**default** [create employee — API](../core-hr/create-employee-api.md); then pick the **position** that matches their job. **Do not assume** the grid already contains the right person or rate—see [scheduling README](./README.md) (*Mandatory prerequisites*).
- **Shared / multi-location employees:** A person may be valid in CoreHR and schedulable at **location B** but still **missing from the grid at location A** until **that** brand’s schedule includes the **position** section and the person is added with **+** on the position row ([Add employee to a position](#add-employee-to-a-position)). Do not assume they appear on the primary brand’s schedule just because they were added at the secondary.

## Empty schedule: “Build schedule from scratch”

The **Build schedule from scratch** action appears when the schedule for the current context is **empty** and has **not been created before** (no prior “built” grid)—typically alongside the empty-state prompt **“How would you like to get started?”** and alternatives such as copy from a previous day, load templates, or smart scheduling. Once positions and the grid exist for that schedule, this path is usually **not** offered the same way; use **[Add positions when the schedule already exists](#add-positions-when-the-schedule-already-exists)** below, or add employees via the **+** control on a position row, if the user needs to change an already-built schedule.

## Manage Schedule Positions dialog

**Manage Schedule Positions** opens when you pick positions—either from **Build schedule from scratch** (empty grid) or from the **Add/remove positions** toolbar control (existing grid); see [Add positions when the schedule already exists](#add-positions-when-the-schedule-already-exists). In this dialog you **select the position(s)** so those **job roles** appear as sections on the grid. Use **Select Schedule Positions** / **Select a Position** to pick one or more positions; the **Selected Positions** table lists what you chose. **Do not** turn on **Add all employees for the selected positions** by default—see [Default: avoid “Add all employees”](#default-avoid-add-all-employees). After **Save**, add individuals with [Add employee to a position](#add-employee-to-a-position). **Cancel** closes without saving; **Save** applies your selections and refreshes the grid.

## Add positions when the schedule already exists

Use this when the schedule is **already created** (you see the normal grid, not only the empty-state “How would you like to get started?”) but the **position you need is missing**—for example the employee’s job is **Bartender** and only other positions appear on the grid.

1. In the **Schedule** toolbar, open **Add/remove positions**. The control is often **icon-only**; the accessibility **tooltip** reads **Add/remove positions** (the button may also show a **position count**, e.g. `1/29`). Use `browser_snapshot` or hover to confirm the right control if labels differ by build.
2. That opens **Manage Schedule Positions**—same dialog and fields as [above](#manage-schedule-positions-dialog). Add the missing **position(s)** with **Add all employees** **left unchecked**, then **Save**.
3. `browser_wait_for` (a few seconds) while the schedule reloads, then `browser_snapshot` and confirm the new **position** section appears. Add the needed person(s) with [Add employee to a position](#add-employee-to-a-position) before creating shifts on their row.

## Add employee to a position

Use this when the **position block is already on the grid** (see [Add positions when the schedule already exists](#add-positions-when-the-schedule-already-exists)) but **specific people** are still missing. This is the **preferred** way to attach employees (see [Default: avoid “Add all employees”](#default-avoid-add-all-employees)), including when you need **one more** person on a role.

### Flow

1. `browser_snapshot` — find the **position** section (e.g. **Barista**). On the **position header row** (same line as the position name and optional **Position Notes**), click the **+** control (**add** / add-employee for that position—not the **+ Shift Template** control elsewhere).
2. An **Add employees** panel opens (title **Add employees**) with **Search employees** and a **list** of people eligible to add.
3. Optionally filter with `browser_type` / `browser_fill_form` on **Search employees**.
4. `browser_click` the target `listitem` row (employee name). The person is added to that position; the row may show a remove (**✕**) affordance while the panel stays open.
5. `browser_click` the panel close control (**✕** button on **Add employees**) to dismiss.
6. `browser_snapshot` — confirm a new **employee row** appears under that **position**, with the **job/position label** (e.g. **Barista**) next to the name, above **Unassigned Shifts** when present.

**Not preferred:** Loading everyone via **Add all employees for the selected positions** in **Manage Schedule Positions**—only if explicitly required; otherwise keep using this **+** flow for each needed name.

**Tests / automation policy:** For scripted runs, still **create the employee first** (API default) with the correct **position** and brand, then **add only that person** with the steps above—see [scheduling README](./README.md) (*Mandatory prerequisites*).

### Automation hints

- Pick employee: `getByRole('listitem').filter({ hasText: 'Exact Name' })` or the first snapshot `ref` for the row.
- The list may include a **`dropdown-header`** row that repeats the search string; the **selectable** row is usually `li` with class **`assigned`** (and **Shared** badge when applicable)—prefer that row over the header for clicks.
- Close: `getByRole('button', { name: '✕' })` on the **Add employees** header, or the close control from the latest snapshot.

## Fast path (minimal steps)

**Empty grid:** follow steps 1–5. **Grid already built, position missing:** skip to [Add positions when the schedule already exists](#add-positions-when-the-schedule-already-exists) (toolbar **Add/remove positions** → same modal → **Save**).

1. `browser_snapshot` — confirm the empty-state card **“How would you like to get started?”** is visible (or equivalent). If the grid is **already built** and you only need another position, use **Add/remove positions** instead of this list from step 2 onward.
2. `browser_click` **Build schedule from scratch** — opens **Manage Schedule Positions** (see [above](#manage-schedule-positions-dialog)).
3. In the **Manage Schedule Positions** modal:

    - **Select position(s)**: Click **Select a Position** / the multiselect trigger to open the list (search box **Search...** appears when open). Click a **listitem** row for the target (e.g. **Bartender**). Selected rows show a check; chosen positions appear in **Selected Positions** table.
    - **Add all employees:** Leave **unchecked** unless the user or test **explicitly** asked for bulk add—see [Default: avoid “Add all employees”](#default-avoid-add-all-employees).
    - `browser_click` **Save**.

4. `browser_wait_for` (3–5s) while **Loading schedule** runs, then `browser_snapshot`.
5. **Verify**: New **position** section(s) appear. **Add each needed employee** with [Add employee to a position](#add-employee-to-a-position) (**+** on the position row)—do not rely on **Add all employees** unless required. URL stays under `/schedule`.

## Critical UI quirks (saves retries)


| Issue | What to do |
| --- | --- |
| **“Add all employees” click times out** (only if bulk add is explicitly required) | The open **position dropdown** can **block** the checkbox. **Collapse** the multiselect (chevron / outside click) **or** click the **label** “Add all employees for the selected positions”. Prefer [Add employee to a position](#add-employee-to-a-position) instead. |
| Position list is long | Use **Search...** in the dropdown, then click the matching **listitem**. |
| Multiple positions | Select each row in the multiselect; **Select All** at the bottom only when appropriate. |
| Modals on load | Dismiss **“For your review”** (e.g. **Ignore**) if it blocks the schedule. |
| Asserting **employee** row vs **Add employees** panel | The same **name** can appear in the picker and on the grid—**ignore** nodes inside **Add employees** / **assign-employees-select** when asserting **schedule** rows. |


## Schedule management → Copy from (Schedule Copy)

On the **Schedule** toolbar, open **More** (⋯). The panel is associated with **Schedule management** (tooltip on some builds; icon may have been a **wrench** on older shells). Sections are typically **Scheduling** and **Copy & reuse**:

- **Scheduling:** **Remove unassigned employees**; **Revert changes** (often **disabled** until there are unsaved edits—confirm on the brand).
- **Copy & reuse:** **Copy from**, **Copy shifts to**, **Load schedule templates**, **Save schedule to templates**.

**Print schedule audit** may live on the **Print** toolbar action on some builds rather than inside this menu—use the latest `browser_snapshot` if a test depends on it.

**Copy from** opens a modal whose **title**, **source picker**, and **wording** depend on whether you are in **daily** or **weekly** view. The **three toggles** and the **merge warning** below match across both views unless the product changes.


|  | **Daily** (`view=DAILY`) | **Weekly** (`view=WEEKLY`) |
| --- | --- | --- |
| **Title pattern** | **Copy from a previous day to [target day]** | **Copy from a previous week to [week range]** |
| **Instruction** | **Select the date to copy from.** | **Select the week to copy from.** |
| **Source** | Single **date** field (placeholder **MMMM DD, YYYY**) and **Clear** | **Month** (e.g. **March 2026**) with prev/next; **Week 1 … Week N** rows with date ranges (e.g. **Mar 22 - Mar 28**). Rows may show **This week has no data.** |


**Toggles (both views):** **Copy Sales Revenue**; **Ensure shifts don’t overlap with an employee's availability and sickness and absences** (with helper text that overlapping shifts become **unassigned**); **Copy Shifts for specific positions**.

**Copy Sales Revenue:** In **daily** view, turning this on copies **forecasted** sales revenue into the **opened schedule day** (the UI still labels the control only **Copy Sales Revenue**). Use **Close** / **Copy** in the modal footer as needed.

**Warning (both views):** Copied data **merges** with the existing schedule; shifts for **deactivated** employees appear as **unassigned shifts**.

## Schedule management — remove unassigned, save/load templates

The same **More** (⋯) → **Schedule management** panel exposes **Remove unassigned employees**, **Save schedule to templates**, and **Load schedule templates** (see the menu list under [Schedule management → Copy from](#schedule-management--copy-from-schedule-copy)).

### Remove unassigned employees

- **Menu:** **Remove unassigned employees** (`getByRole('button', { name: 'Remove unassigned employees' })` or `link`, depending on build).
- **Observed:** No in-page modal appeared in the accessibility snapshot after the action; a Playwright run listening for `dialog` (native `alert` / `confirm` / `prompt`) did **not** receive an event—so this path does not rely on a **window.confirm** in this environment. The schedule grid **refreshed** after the click. Treat as **data-changing**; only use in tests when the scenario explicitly requires it.

### Save schedule to templates

Opens a modal (container may carry `automation="saveScheduleTemplateModal"`).

- **Title pattern:** **Save Template for week [start] - [end]** — the range is the **business week**, even when you are in **daily** view (`view=DAILY`); e.g. with the day **Mar 30** open, the title can still read **Save Template for week Mar 29 - Apr 04**.
- **Template Name:** textbox placeholder **Write template name here...**
- **Template Description:** placeholder **Write template description here...**; **Characters remaining: 150**
- **Shifts Assignee Status:** intro **Select what type of shifts assignee status you want to be saved in the created schedule template** — radios **All** (default), **Assigned**, **Unassigned**
- **Save filtered schedules as templates** (checkbox): **Turn on to keep applying schedule filter selection to this template. Turn off to save the entire week to a template**
- **Save all assigned shifts as unassigned** (checkbox): **Enable if you want the assigned shifts to be saved as unassigned shifts in the schedule template**
- **Include forecasted sales** (checkbox): **Enable to save the forecasted sales in the schedule**
- **Footer:** **Cancel** | **Save**

### Load schedule templates

- **Title:** **Load Templates**
- **Table:** **Template name**, **Created on**; each row has **Delete** and **Load**
- **Footer note:** the modal shows a line starting with **For schedule template with sales forecasted saved, upon loading the forecasted sales will automatically overwrite the selected week existing forecasts, if some revenue centers were removed their data will be dropped**

## Automation hints (Playwright-style)

- **Schedule management** → **Copy from**: open **More** (⋯), then `getByRole('button', { name: 'Copy from' })` or `getByRole('link', { name: 'Copy from' })` (see [Schedule management → Copy from (Schedule Copy)](#schedule-management--copy-from-schedule-copy)).
- **Remove unassigned employees** / **Save schedule to templates** / **Load schedule templates**: same panel, then `getByRole('button', { name: '…' })` or `link` matching the menu label (see [remove unassigned, save/load templates](#schedule-management--remove-unassigned-saveload-templates)). If another modal (e.g. save template) is open, it **blocks** clicks to the toolbar—**Cancel** or **Save** first.
- Multiselect: first open trigger often `getByText('Select a Position')`; pick row with `getByRole('listitem').filter({ hasText: 'Bartender' }).first()` when unambiguous.
- **Add all employees** checkbox: avoid enabling it by default; if a scenario **explicitly** requires it and the click fails, `locator('label').filter({ hasText: 'Add all employees for the' })` can work when the naked container click fails.
- **Save**: `getByRole('button', { name: 'Save' })` inside the modal.

## Related

- Login: `.cursor/skills/harri/auth/harri-playwright-login/SKILL.md`
- Brand + Schedule: [harri-employer-navigation.md](../navigation/harri-employer-navigation.md)
- Remove a shift from the timeline: [shift management — Delete or remove](./shift-management.md#delete-or-remove-a-shift) (right-click shift → **Delete**)
- **Create** or **edit** shifts (timeline click / drag, **Edit shift** modal, **Save** / **Save & Publish**): [shift-management](./shift-management.md) — after the employee row exists on the grid ([Add employee to a position](#add-employee-to-a-position); avoid bulk **Add all employees** unless explicitly required).

