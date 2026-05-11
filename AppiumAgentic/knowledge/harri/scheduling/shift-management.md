# Harri — shift management (Playwright MCP)

This doc covers **creating** new shifts on the timeline and **editing** shifts that already exist. The app uses the **same shift dialog pattern** for both: **Employee**, **Position**, **Start Time** / **End Time** (`hh:mm a`), templates, breaks, notes, and **Save** / **Save & Publish**. The dialog title differs—**Create shift** when drawing or opening a new block, **Edit shift** (with weekday + date) when changing an existing pill.

## Prerequisites

- **MCP server**: `user-Playwright` (read tool schemas under `mcps/user-Playwright/tools/` before calling). Use `browser_run_code` for `page.mouse` when clicking or dragging by pixel coordinates.
- **Session**: Logged in (see `.cursor/skills/harri/auth/harri-playwright-login/SKILL.md`), correct **brand**, **Schedule** open — reach it via [Harri navigation](../navigation/harri-employer-navigation.md) (menu), not by pasting URLs unless the user asks. Use the **Daily schedule** / **Weekly schedule** view control (chevron) to switch modes; see [schedule views](./schedule-views.md). **Weekly view is preferred** when adding **several shifts for the same employee across multiple days** (faster); use **daily** view when working on **one day** only.
- **Employee for this run:** For automated tests, **create the employee first** in this session—**default** [create employee — API](../core-hr/create-employee-api.md); **do not reuse** pre-existing rows unless the test/user explicitly names a fixture. See [scheduling README](./README.md) (*Mandatory prerequisites*).
- Grid must already list the **position** and **that employee** before placing a new shift (e.g. after [build-schedule](./build-schedule.md)). If the schedule exists but the **position is not on the grid**, use the **Add/remove positions** toolbar control (tooltip **Add/remove positions**) to open **Manage Schedule Positions**—see *Add positions when the schedule already exists* in that doc. Target the row whose name matches the person **you** created—**do not** assume a random or “looks right” row.
- Dismiss **“For your review”** (e.g. **Ignore**) if it blocks the grid.
- **Overnight shifts:** When the test asks for an **overnight** shift, interpret that as **BD → next BD** (two business days), not only “after midnight.” Set **Start Time** / **End Time** so the span matches that intent—see [Overnight shift (Harri terminology)](../common-knowledge/business-day-configuration.md#overnight-shift-harri-terminology) and [Overnight shifts (indicators, editing, modal)](#overnight-shifts-indicators-editing-modal) below. **Do not** default to generic “night shift” wall times (e.g. **10:00 pm → 6:00 am**) as a stand-in without BD alignment—see [Common mistake — “night shift” wall times vs Harri overnight](../common-knowledge/business-day-configuration.md#common-mistake-night-shift-wall-times-vs-harri-overnight).

## Overnight shifts (indicators, editing, modal)

For shifts that **extend over two business days**, the UI distinguishes the **start BD** from the **next BD** on the grid and restricts editing when the dialog is opened from the wrong day.

### On the schedule grid (outside the modal)

On the **shift pill** (not inside **Edit shift**):

| Business day | Chevron / arrow | Typical label (tooltip or accessibility name) |
| --- | --- | --- |
| **First BD** (start day) | Points **right** | **Extends over the next business day** |
| **Second BD** (following day) | Points **left** | **Extends from the previous business day** |

The icon is a small chevron next to the time range; direction matches “forward” vs “back” across the BD boundary.

### Edit shift modal opened from the second business day

If you open **Edit shift** for that overnight from **Daily** view on the **second** business day (the day where the shift “continues”):

- A banner shows this **verbatim** copy: **Shifts extending over two business days can be edited only from the previous business day.**
- **Start Time**, **End Time**, and other fields are **not editable** in that state—make changes by opening **Edit shift** for the **same shift** from the **first business day** (start day).

Automation: assert the banner when testing “read-only from second BD”; assert chevron direction and labels on pills when validating overnight presentation on each day.

## Closed days (shift modal)

When you **create** or **edit** a shift on a **calendar day** that is configured as a **closed day** for the location, the shared shift dialog still opens as usual (**Create shift** from the timeline, or **Edit shift** from a pill). The main difference is in the **dialog title**, not a separate “closed day” screen.

**Prerequisite for tests:** To get a reliable **closed** or **partially closed** scenario, configure the date (and time window, if partial) under **Settings** first—see [Testing and automation (prerequisite)](./schedule-views.md#testing-and-automation-prerequisite) in schedule views.

### Title line

The heading typically combines:

- **Create:** **`Create shift`**, then the **weekday and full date** (e.g. **Friday - May 15, 2026**), then the suffix **`(Closed)`** in parentheses when that day is **fully** closed—e.g. **`Create shift Friday - May 15, 2026 (Closed)`**.
- **Edit:** The same pattern with **`Edit shift`** instead of **`Create shift`** when changing an existing shift on that day (wording may mirror create; confirm on the brand).

**Partially closed date:** When settings close **only certain hours** on that calendar date (not the whole day), the title line often includes **Partially closed** after the date, with the **partial window start and end times** in the same status text (Create and Edit should match). Assert the **exact** substring and times your test case expects; capture **live copy** on the brand if labels differ.

So **automation can assert** the full closed-day case by checking the **modal heading** for **`(Closed)`** next to the date, in addition to [grid header styling on Schedule](./schedule-views.md#closed-days-configured-closed-days). For **partial** closure, assert **Partially closed** and the **time window** in the heading per above.

### Fields and save actions

**Start Time**, **End Time**, **Employee**, **Position**, templates, stations, notes, and **Save** / **Save & Publish** behave like any other shift on a normal day unless the product adds **extra banners or validation** for closed days—if a test depends on a specific warning or block, capture the **live modal copy** on that brand.

**Related:** Where closed days are configured (outside Schedule), full vs partial, and test prerequisites: [schedule views — Closed days](./schedule-views.md#closed-days-configured-closed-days); McD labor context: [MCD labor model README](../labor-model/mcd-labor-model/README.md).

## Row targeting (important)

Applies to **both** a timeline **click** (Create shift) and a **drag** — wrong row = wrong employee or no modal.

- There are **multiple** timeline row containers (one per employee row plus possible header/padding). **Do not** assume the first match from a loose text walk is the timeline: a wrong match can be a **small** strip (tiny height) and clicks/drags will miss or hit the wrong band.
- Reliable approaches:
  1. **`browser_snapshot`** — note **row order** under the position (e.g. Bartender), then in code locate the row whose **ancestor** text includes the **employee name** and **position** (e.g. `Test Future` + `Bartender`), and use **that** row’s wide timeline cell (the drawable strip), **or**
  2. After identifying the correct row index once for a stable layout, reuse the same index for the same brand/section.
- Confirm the chosen timeline cell has a **sensible height** (e.g. ~40px+), not ~18px.

## Create shift from timeline click (recommended — more stable)

Use this when you want **reliable times** and simpler automation: **no drag math**, **no snap-to-grid surprises** from drawing.

1. **`browser_snapshot`** — confirm the **position** section and **employee** row are visible; resolve the correct **wide timeline cell** for that employee (**Row targeting** above).
2. **Single-click** the **timeline strip** for that row — target **inside** that cell at an X position roughly where the shift should **start** (optional but helps default times). Use **`browser_click`** with a ref if the snapshot exposes one, or **`browser_run_code`**: `page.mouse.click(x, y)` using the row’s `boundingBox()` and a fraction of width from the live header mapping if needed.
3. **`browser_wait_for`** (short) + **`browser_snapshot`** — a **Create shift** (or equivalent) **modal** should open with **employee**, **position**, **Start Time** / **End Time** (`textbox` **hh:mm a** pattern), and **Save** / **Save & Publish**.
4. **Fill the dialog** (see [Shared shift modal](#shared-shift-modal-create-and-edit)):

    - **Employee**: choose the right person if not already selected (multiselect / list).
    - **Start Time** / **End Time**: set explicitly (e.g. `1:00 pm`, `4:00 pm`) — **`browser_fill_form`** with refs from the latest snapshot; use field order in the snapshot (**start** then **end**) when both are time inputs.
    - Leave templates/breaks as needed for the test case.

5. **`browser_click`** **Save** (use **Save & Publish** only if the user asks).
6. **`browser_snapshot`** — confirm the new **UNPUBLISHED** block and hours on the **employee** row.

**Why it’s more stable**: times come from the form, not from pixel-perfect drags or half-hour snapping on the canvas.

## What to drag (alternative: draw by dragging)

- The drawable surface is the **wide timeline cell** on the employee’s row (usually an inner grid of hour lines whose **column count** matches the number of hour divisions for that view).
- **Scroll** the employee name into view first (`scrollIntoViewIfNeeded` on the name or row) so `boundingBox()` is correct.

### Dynamic header hours (brand-specific)

- The **schedule header** (hour labels above the grid: e.g. `8a`, `12p`, `4p`) is **not fixed** — **range, count, and order can differ by brand**, or day type.
- **Do not** hardcode a global “8a = index 0 …” map for every run. After navigation, **derive indices or pixel positions from the current page** (see below).

## Mapping time to X (read the live grid)

1. **Column count `n`**: From the employee row’s inner timeline, read how many **equal-width** slices the grid uses (the product exposes this via the timeline styling—e.g. a CSS custom property on the hour-lines container). That count is **`n`** for drag math: `sliceWidth = box.width / n`.
2. **Start / end indices** (0-based): Build a **per-page** list of hour labels **in header order** (same order as the ticks above the grid). Match the user’s **start** and **end** times to those labels — e.g. find the index of **1p** and the index of the first tick **after** the shift’s last hour (**5p** if the shift ends at **4:00** and each tick is one hour). If label text differs by locale or format, match on normalized text or parse times from tooltip/title text on ticks if present.
   **Preferred when labels are quirky**: In `page.evaluate`, locate the **header** cells/ticks for the same horizontal band as the grid, and either:
   - build `label → index` for `i ∈ [0, n-1]`, or  
   - read horizontal positions for the tick that matches start and end — then map to **page** coordinates with the row’s timeline cell box (align X relative to the timeline width).
3. **Uniform grid formula** (when equal divisions match `n`):
   - `xStart = box.x + (startIndex / n) * box.width`
   - `xEnd = box.x + (endIndex / n) * box.width` — where `endIndex` is the **left edge of the hour after** the shift’s end (e.g. shift **1p–4p** → end at **5p** tick index).
4. **Snap / rounding**: If the product snaps to **:15 / :30 / :45**, the drag may not land on exact wall times — **verify** the pill or open the shift dialog and fix **Start Time** / **End Time**.

*Example (illustrative only — your brand may use a different first hour and `n`):* a layout might show **8a … 7a** with **`n = 23`**; another brand might start at **6a** or use fewer columns. Always **resolve indices from the current header + column count**, not from memory.

## Mouse drag pattern (`browser_run_code`)

Use the **center Y** of the row: `y = box.y + box.height / 2`.

```text
move → down → move (with steps) → up
```

- Add short **`waitForTimeout`** (tens–hundreds of ms) between **move**, **down**, and **move** if the UI is flaky.
- Use **`steps: 25–40`** on the horizontal move so the app registers a drag, not a click.

## Edit shift (existing pill)

Use this when a **shift already exists** on the timeline and you need to **change who, when, template, breaks, or metadata**—or **remove** the shift from the dialog.

### How to open the Edit shift modal

1. **`browser_snapshot`** — find the **shift pill** on the correct **employee row** and day (daily or weekly layout). Pills show a time range (e.g. `9am`–`6pm`) and often an **UNPUBLISHED** (or similar) state in the accessible name.
2. **`browser_click`** (normal **left** click) on the **shift block** — opens **Edit shift** with a title like **Edit shift** plus **weekday and calendar date** (e.g. `Wednesday - Mar 25, 2026`).
3. **`browser_snapshot`** — confirm the dialog is active and read **refs** for the fields you will change.

**Overnight from the second BD:** If the shift spans two business days and you opened **Edit shift** from the **second** day’s column, expect the restriction banner and disabled fields described in [Overnight shifts (indicators, editing, modal)](#overnight-shifts-indicators-editing-modal). To edit times, open the same shift from the **first** business day.

**Alternate path:** Right-click the shift pill → context menu → **Edit** (same context menu as [Delete or remove a shift](#delete-or-remove-a-shift)). Use when left click does not open the editor.

### Delete or remove a shift

- **Right-click** the shift pill → **Delete** in the context menu (fastest when the app exposes it).
- Or open **Edit shift** (left-click the pill), then use footer **Delete Shift**.

### What you can change

Use [Shared shift modal](#shared-shift-modal-create-and-edit) as the field checklist. Typical mappings:

- **Who** — **Employee** multiselect; **Unassign** where shown.
- **Role** — **Position** (when editable).
- **Template / value** — **Shift Template**, **Shift Value** if shown.
- **When** — **Start Time** / **End Time** (and extra segments if **+** is present).
- **Breaks** — Paid vs unpaid rows.
- **Stations** — **Add Station** when required.
- **Tags / Revenue Center** — reporting filters.
- **Notes** — **Shift note to employee**.
- **Remove shift** — see [Delete or remove a shift](#delete-or-remove-a-shift) above.

## Shared shift modal (Create and Edit)

Exact labels can vary by brand; this pattern matches both **Create shift** and **Edit shift** dialogs:


| Area | Purpose |
| --- | --- |
| **Title** | **Create shift** for new blocks; **Edit shift** + weekday/date for existing pills. If the shift falls on a **closed day**, the title usually includes **`(Closed)`** after the date—see [Closed days (shift modal)](#closed-days-shift-modal). |
| **Premium / warning** (edit often) | Banner such as *Shift changes may result in a premium payment* — read if the test cares. |
| **Overnight (second BD)** | If **Edit shift** was opened from the **second** business day for a two-BD shift: banner *Shifts extending over two business days can be edited only from the previous business day.* — fields disabled; see [Overnight shifts (indicators, editing, modal)](#overnight-shifts-indicators-editing-modal). |
| **Employee** | **Select employee for this [Position] shift** — multiselect; **Unassign** may appear when editing. |
| **Position** | Role (e.g. **Bartender**); **Clear** where shown. |
| **Shift Template** | Optional picker for **brand-level** templates defined on Schedule (**+ Shift Template**); choosing one **prefills** shift details (times, breaks, stations, etc.). May show **No Results** if no template matches—often because **position** does not align. |
| **Shift Value** | Numeric (e.g. spinbutton) — use when the scenario requires it. |
| **Start Time / End Time** | Two **hh:mm a** textboxes; rows may support **+** / remove for **segments** if enabled. |
| **Breaks** | **Paid** / **Unpaid**: length, start/end; **+** / remove rows. |
| **Add Station** | Optional. |
| **Tags** | Multiselect; **Clear**. |
| **Revenue Center** | Selector; **Clear**. |
| **Shift notes** | **Shift note to employee**; **Clear**. |
| **Footer** | **Delete Shift** (usually when editing), **Save & Publish**, **Save**. |


### Shift templates (brand-level) and the Shift Template field

**Where templates are defined:** On **Schedule**, use **+ Shift Template** in the strip **above** the grid to open **New Shift Template** and save **brand-level** definitions (description, code, color, **Position(s)**, times, stations, breaks, etc.). See [schedule views — Shift templates (brand-level)](./schedule-views.md#shift-templates-brand-level).

**How they connect to this dialog:** In **Create shift** / **Edit shift**, **Shift Template** lists templates you can apply so **shift details are prefilled** from that definition—adjust any field after applying if the scenario requires it.

## Save behaviour (create and edit)

- **`browser_click`** **Save** — default for tests that should leave shifts **unpublished** unless stated otherwise.
- **`browser_click`** **Save & Publish** — only when the **user or test case explicitly** requires publishing.
- After save: **`browser_wait_for`** (short) + **`browser_snapshot`** — confirm pill times/state and row **Hours** / **Cost** update.

## Verify and fix

1. After **Create shift**, **drag**, or **Edit shift** + **Save**, **`browser_snapshot`** (or confirm visually / by accessible name that the block shows **UNPUBLISHED** and the expected range) so the block reflects the expected range.
2. If times are wrong after a **drag**, open the pill (**Edit shift**) → set **Start Time** / **End Time** → **Save**. Use **Save & Publish** only if requested.

## Automation hints

- **Times in dialog**: There are **multiple** **hh:mm a** time fields; use the latest snapshot’s field order (**start** then **end**) or scope to the open dialog so you don’t hit filters elsewhere on the page.
- **Open edit**: Prefer **refs** from the latest `browser_snapshot` on the shift block; match by time range and row; avoid ambiguous clicks when many pills share the same label text.
- **Menu**: `browser_click` the shift with `button: "right"`, then choose **Edit** or **Delete** from the context menu per [Delete or remove a shift](#delete-or-remove-a-shift).

## Related

- **Closed days** — grid headers vs **`(Closed)`** in the shift dialog: [schedule views — Closed days](./schedule-views.md#closed-days-configured-closed-days)
- Brand-level **shift templates** (Schedule strip, **+ Shift Template**): [schedule views — Shift templates (brand-level)](./schedule-views.md#shift-templates-brand-level)
- Build schedule grid + add people: [build-schedule](./build-schedule.md)
- Where warnings appear (modal, pill, row, panel): [schedule-views — Warnings](./schedule-views.md#warnings)
- Open Schedule: [harri-employer-navigation.md](../navigation/harri-employer-navigation.md)
- Other-location shift shown as a **timeline overlay** (shared locations): [schedule-views — Other-location (shared) shift overlay](./schedule-views.md#other-location-shared-shift-overlay)
