# Schedule views (daily vs weekly)

The Schedule shell uses the page **heading** **Scheduling** (level-1 in the main pane). The **view control** beside it is a combobox that shows the current mode (e.g. **Daily schedule** or **Weekly schedule**) with a **chevron**—use it to **switch between schedule views**.

**Terminology:** [Common knowledge (WFM)](../application-overview.md#common-knowledge-wfm) defines **business day (BD)** and **business week (BW)**. **Overnight shift** in Harri is a shift that **crosses two business days** (starts on one BD, ends on the next)—not defined by crossing **12:00 AM** alone; when placing or checking overnight spans on the grid, follow [Overnight shift (Harri terminology)](../common-knowledge/business-day-configuration.md#overnight-shift-harri-terminology).

| View | Purpose |
| --- | --- |
| **Weekly** | Shows the **full business week**. Use it to **add and manage employees’ shifts for the entire week** in one place. |
| **Daily** | Shows a **single day’s schedule**. Use it to **manage employees and shifts for that day** only. |

**Preference:** If you are adding **multiple shifts for one employee on multiple days**, it is **preferred to use weekly view** so you stay in one screen and move through the week without switching days—this is usually **faster** than hopping day-by-day in daily view. Use **daily** view when the work is **only** for a single date.

## Date / week navigator (in the Schedule header)

What you see depends on the **selected view** (daily vs weekly):

| View | Navigator behaviour (typical) |
| --- | --- |
| **Daily** | Moves the schedule **one day** at a time: a **short date** (often in a textbox), a **weekday + calendar date** label (e.g. Wed, Apr 1), and **previous / next** controls to step days. |
| **Weekly** | Moves the schedule by **business week** (same region of the header; labels reflect the current week range). |

### Past vs future dates (locks)

**Schedules in the past are usually locked** in the product—creating or editing shifts, publishing, and other changes may be unavailable or restricted compared with **future** days. When choosing a calendar day for a test or automation run, **prefer dates in the future** unless the **test case or user explicitly** requires a **past** date (for example historical checks or behaviour that only applies to locked periods).

**Automation preference:** Use this **in-app date or week navigator** (click the date area, use **previous / next**, or the picker if one opens) to reach the target **day** or **week**. **Prefer that over `browser_navigate`** to a dated `/schedule?...` URL when you only need to change the schedule date—unless the **user or test case explicitly** asks for URL-based navigation (see [Harri navigation](../navigation/harri-employer-navigation.md) *Direct URLs*).

### Faster navigation (calendar vs stepping)

When the target **calendar day** is **many** steps away and using **previous / next** would mean **many** clicks, **click the date** (or the date field in the header) and use the **calendar** that opens to select the needed day in one go. Prefer that over repeated next/previous for both speed and more stable automation.

For **weekly** view, the same idea applies when the target **business week** is far away: use the header’s date/week control to open the **picker** and jump to the right week when the product exposes that, rather than stepping **previous / next** many times.

Brand builds may differ slightly in **where** the clickable date lives—use `browser_snapshot` to resolve the control that opens the calendar.

The URL still updates to reflect mode (`view=WEEKLY` vs `view=DAILY`) and the selected date or week; treat URL changes as a side effect of using the navigator, not the default way to jump.

## Closed days (configured closed days)

A **closed day** is a **calendar day** on which the location is configured **not** to operate as a normal business day for scheduling purposes (e.g. full-day closure or special calendar rules). **Where it is configured** depends on brand and labor model: typically **Settings** → the workforce area → **Labor Model Settings** (title may vary) under **Closed dates** / related **Store operating hours**; for **Forecasting & labor model** flows, **Operating hours** (closed days, weekday rules) may appear in [Forecasting & labor model settings (ABS)](../labor-model/abs/forecasting-labor-model-settings.md). Schedule **reads** that configuration; it does not define closed days on the grid itself.

### Full-day closed vs partially closed date

| Term | Meaning |
| --- | --- |
| **Full-day closed** | The calendar day is closed for the **whole** operating window relevant to scheduling (the case that usually matches **tinted day headers** on Schedule and **`(Closed)`** in the shift modal—see below). |
| **Partially closed date** | Settings define closure for **only certain hours** on that calendar date, not the entire day. The **shift modal** title often reflects this with **Partially closed** and the **partial window start and end times** in the same line as the date—confirm wording on the brand. The **grid** may or may not use the same full-day header styling as a fully closed day; **verify visually** when automating partial cases. |

### Testing and automation (prerequisite)

If a **test case** requires a **closed** or **partially closed** day, **Schedule cannot be used to invent that state**—you must align **Settings** with the scenario first:

**Do not** rely on **searching** week by week on Schedule until a day “looks” closed or partially closed. If the scenario needs a specific closure type and window, **configure it** under **Settings** (or abort with a clear blocker). See [Test setup via Settings](../common-knowledge/test-setup-via-settings.md).

1. Open **Settings** and go to the brand’s **Closed dates** / **Labor Model Settings** / **Operating hours** (exact labels and path vary—see links in the paragraph above).
2. **Inspect** what is already defined for the target **location** and **calendar date(s)**. For **partial** closure, note the configured **start and end times** of the closed window.
3. **Add or edit** rules **only when needed** so the case’s **date** and (for partial) **time window** match. Prefer **disposable dates** or **test-approved locations** when your process allows, so you do not overwrite shared fixtures.
4. Return to **Schedule**, navigate to that **calendar day**, then create or edit shifts and assert [grid presentation](#how-closed-days-appear-on-the-schedule-grid) and [shift modal copy](./shift-management.md#closed-days-shift-modal) as specified.

### How closed days appear on the Schedule grid

The Schedule grid **does not** usually print the word **Closed** in the **day column header**. Instead, **closed** days are distinguished from ordinary days using **visual styling** on the **day header cell** (weekday + date, e.g. **Fri 15**):

| Cue | Typical presentation |
| --- | --- |
| **Header background** | The **day column header** often uses a **tinted background** (e.g. light peach or orange) compared to **non-closed** days in the same week (often **plain white**). |
| **Icon** | A **small circular badge** with a **calendar**-style icon may appear **beside** the weekday/date label. |

**Weekly schedule:** Each day of the business week has its own column header. **Any** day in that week that is configured as closed can show the styling above; **multiple** days in one week may each show it if they are all closed or otherwise flagged the same way.

**Partially closed dates:** Do not assume the same header treatment as a **full-day** closed column—some brands only surface partial closure in the **shift dialog** title (with the time window), not in the day header.

## Shift templates (brand-level)

On **Daily** and **Weekly** schedule, a strip **above** the grid (under the main header row with the date, **publish** control, and toolbar) shows **+ Shift Template** and **chips** for templates already defined (each chip typically shows a **name**, **total hours**, and **time range**).

| Action | Meaning |
| --- | --- |
| **+ Shift Template** | Opens **New Shift Template** to define a **brand-level** template for this scheduling context (same brand/location scope as the open Schedule). |
| **Template chip** | Selectable shortcut to reuse that template when placing or editing shifts (exact interaction follows the product—e.g. apply before or during **Create shift** per [shift management](./shift-management.md#shift-templates-brand-level-and-the-shift-template-field)). |

**New Shift Template** (typical fields, labels vary by brand): **Shift description**, **Shift code**, **Shift color**, **Position(s)** (often **All positions** or specific roles), **Shift value**, **Start time** / **End time** (with **+** for extra segments), **Add Station**, **Paid breaks** / **Unpaid breaks**.

**Using templates on shifts:** When you **create** or **edit** a shift, choosing a **Shift Template** in the shift dialog **prefills** details from that definition—e.g. **times**, **stations**, **breaks**, and other fields the template carries—so you do not re-enter them manually. Full dialog behaviour: [shift management — Shared shift modal](./shift-management.md#shared-shift-modal-create-and-edit).

**Position alignment:** Set the template’s **Position(s)** to **match or align with** the **employee’s position** on the row where you will use the template. If the template is scoped to roles that do not fit the person you are scheduling, the **Shift Template** picker in **Create shift** / **Edit shift** may show **No Results** or the wrong options—**pick or build templates for the same (or compatible) position** as the employee row.

## Schedule filters (toolbar)

In the **Schedule** header toolbar, open the **filters** control (often an **icon-only** button with a **sliders** / filter-style glyph—it sits with other actions such as **Group by** / **Sort by**, **Add/remove positions**, charts, print, and **More** (⋯)). That opens a **dropdown panel** of filters that apply to the **schedule grid** and related chrome for the **current view** (daily or weekly).

**Brand variance:** Lists (positions, employees, stations, revenue centers, tags, etc.) and sometimes whole rows depend on **brand configuration** and permissions. Treat the lists below as **typical groups**; **verify** labels and options on the **brand under test**.

### Who and what appears on the grid

| Area | Typical options |
| --- | --- |
| **Filter By — Categories** | Dropdown: **All Categories** and/or specific **job categories** (e.g. Front of House, Back of House, Quick Service, Retail, On Demand, Management). |
| **Filter By — Positions** | Dropdown: **All Positions** and/or one **position** from the brand's position list (searchable when the list is long). |
| **Show** | Dropdown: **All Employees** and/or a **specific employee** (long searchable list). |
| **Publish Status** | Dropdown: e.g. **All Shifts**, **Published shifts**, **Unpublished shifts**; may offer **Clear Selection** when a subset is chosen. |
| **Hide Unscheduled Employees** | Toggle—when on, employees with no scheduled time in scope may be hidden from the grid (exact behaviour follows product rules for the view). |
| **Show unregistered employees on the Team Live app only** | Toggle—limits which employee rows reflect Team Live registration state. |

### Shift and overlay scoping

| Area | Typical options |
| --- | --- |
| **Tags** | Dropdown: **All tags**, **No tags**, and/or **named tags** configured for the brand. |
| **Revenue Centers** | Dropdown: **All Revenue Centers** and/or specific centers (short codes + names). **Apply to:** checkboxes for **Shifts** and **Sales** (which surfaces the revenue-center filter affects). |
| **Day Parts** | Dropdown: **All Day Parts** and/or named parts (e.g. Breakfast, Lunch, Dinner, Overnight). |
| **Stations** | Dropdown: **All Stations** and/or station names from brand setup. |
| **Only include shifts that start within the selected day parts** | Toggle—when on, day-part selections further restrict which shifts count for the grid/ticker for that scope. |
| **Show unassigned shifts only** | Toggle—narrows the view toward **unassigned** shift rows (may pair with extra controls in some builds). |

### Show / hide schedule options (panel section)

Toggles in the panel control **columns and overlays** on the grid (not the same as [Group by and sort (toolbar)](#group-by-and-sort-toolbar)):

| Option | Role (typical) |
| --- | --- |
| **Cost** | Show or hide **Cost** column(s) on rows. |
| **Day Parts** | Show or hide **day part** bands/labels on the timeline. |
| **Hours** | Show or hide **Hours** column(s); may include sub-checkboxes such as **Weekly scheduled hours** and **Weekly contracted hours** (especially in weekly view). |
| **Station Portions** | Show or hide station-level portion UI when configured. |
| **Show Scheduled Breaks** | Show or hide **break** indicators on shifts. |

### Requests (availability / time off)

| Area | Typical options |
| --- | --- |
| **Show Request** | Master toggle for showing **request** affordances on the grid. |
| **Request types** | Multiselect or checklist (e.g. **Available**, **Unavailable**, **Absence/Holiday/Sickness**), often with a summary like **All Selected** when everything is on. |
| **Include requests awaiting approval** | Toggle—includes requests not yet approved in what the grid highlights. |

### How requests appear on the grid (weekly vs daily)

When request visibility is enabled via the [Requests (availability / time off)](#requests-availability--time-off) options, **employee rows** show **request overlays** on the **same timeline** as shifts (not only in the Requests module). The product often exposes each overlay with a **clear text label** (including for automation).

**Typical label patterns**

- **Availability:** **`Available | …`** or **`Unavailable | …`** with either a **time range** (for example `9am - 5:45pm`) or **`All day`**, depending on how the request was defined.
- **Absence, time off, sickness** (according to which **Request types** are enabled): approved items often read like **`Approved Time off | All day`**, **`Approved Sickness | All day`**, or **`Approved … Absence … | All day`** (exact wording matches the UI). With **Include requests awaiting approval** on, **pending** requests may also surface—confirm behaviour on the brand.

**Weekly schedule**

- The grid shows **one column per weekday** in the business week. Request segments sit **in the day column** for the date they apply to, **next to** that day’s **shift pills** on the same employee row.

**Daily schedule**

- The grid shows **one calendar day** on a **single-day timeline** (hour axis, often with **day part** bands such as Breakfast / Lunch). Overlays use the **same label idea** as weekly view, but only segments for **that selected day** appear.

### Other-location (shared) shift overlay

When an employee has **shared locations** and is **scheduled at a different location** for that day, the Schedule at the **current** location can show a **timeline overlay** that **reflects the shift from the other location** (typically the **time range** plus context such as **where** and **as which position**—e.g. wording such as *Scheduled at … as …* next to the time). This is **informational**: it is **not** the same as a shift **created at the current location**, and it behaves like other **non-shift overlays** on the row—conceptually similar to **request overlays** above (attendance / availability / time off): same **timeline band** as real shifts, but representing **context from elsewhere**, not a local shift pill you own on this brand until you add one.

**For tests:** To assert **overlap** or **Edit shift** on a **primary-location** block, distinguish that overlay from a **new** shift you draw or save **here**; rely on explicit **Create shift** / **Edit** flows for the shift record at **this** location.

### Panel actions

| Action | Meaning |
| --- | --- |
| **Reset Filters** | Clears filter choices back to defaults (confirm behaviour on the brand if the test depends on a clean slate). |
| **Save Used Filters** | Persists the current filter combination for reuse (exact scope—user vs location—follows product behaviour). |

### Automation hints (filters toolbar)

- The filters trigger is usually **icon-only** in the toolbar; use the latest `browser_snapshot` **ref** for the **filters** / **sliders** control rather than a fixed CSS selector. Playwright may resolve it via a class such as `btn dropdown-toggle header-action` on some builds—**prefer snapshot refs** after navigation.

## Schedule publish

**Publishing** makes schedule/shift data available to employees and accessible for use in Teamhub, Punch Management, and Timesheet.

### Publish (toolbar)

In the Schedule **header toolbar**, the **primary publish** control sits next to the **warnings** icon and count (see [Toolbar warning panel](#toolbar-warning-panel-beside-publish) for the separate **warnings list**).

**Labels (varies by state and build):** When there is something to publish for the current week, the control may read **Publish week** or **Publish** (or similar). When the **current schedule scope is already published**, it often shows **Published** and is **disabled** until a change requires publishing again—on some builds the **tooltip** still says **Published week** even though the visible label is **Published** (use `browser_snapshot` / tooltip text to disambiguate in automation).

**Filtered grid:** When [Schedule filters](#schedule-filters-toolbar) are **not** at “show everything” defaults (e.g. narrowed by category, position, employee, tags, day parts, stations, **Publish Status**, etc.), the **primary publish** action publishes **what is shown on the schedule**—the **filtered** set—not necessarily **every** shift in the **full** business week for the location. For tests or operations that must publish the **entire** week, **reset filters** (or set filters to **All** / equivalent) first, then use the publish control and assert against that scope.

### Per-shift

| Action | Where | Notes |
| --- | --- | --- |
| **Save** / **Save & Publish** | **Create shift** / **Edit shift** modal | **Save** keeps work **unpublished** unless the scenario says otherwise; **Save & Publish** publishes from the dialog. Full field and footer behaviour: [shift-management](./shift-management.md). |
| **Publish** | **Right-click** a shift pill on the timeline | Opens a **warnings**-style flow for **that shift** when applicable; confirm with **Publish shift** (or equivalent) in the panel. If there is **nothing** to publish or no blocking issues, the UI may show a disabled **Nothing to publish** (or similar). |

### Per-employee (row overflow)

On each **employee row**, the **three-dots** control beside the name opens a row menu (automation may expose an id such as `manageUnAssignee_<id>`):

- **Publish schedule** — starts a **publish** flow scoped to **that employee** for the **current view** (e.g. daily date in daily view); the toolbar may switch to **Publish schedule** while the flow is active. A side panel can list **warnings** for that scope and offer **Publish shift** / **Nothing to publish** (or similar) depending on state.

### Tests and assertions

- Prefer **Save** in the shift dialog for tests that should **not** publish unless the case explicitly requires **Save & Publish**—see [shift-management](./shift-management.md).

### Automation hints (publish flows)

- **Row three-dots:** resolve the control from the **latest snapshot ref** on the correct **employee row** (same position section); avoid hardcoding `manageUnAssignee_*` ids.
- **Right-click publish:** use `browser_click` with `button: "right"` on the shift block’s snapshot **ref**, then click **Publish** and any follow-up **Publish shift** in the warnings UI.

## Group by and sort (toolbar)

**Current shell (typical):** The Schedule **header toolbar** exposes **Group by** and **Sort by** as **comboboxes** (next to the publish control, before filters). Use the **Group by** list to change **how rows are built** in the grid; use **Sort by** for row order within that grouping. The active **Group by** option shows a **checkmark** in the dropdown. The same choices apply in **Daily** and **Weekly** view; they change **row construction**, not the **time axis** (hours or days).

**Options (Group by, typical):** **Person**; **Position then person**; **Category then person**; **Position** (same semantics as the table in the next section—see [Position sections and Unassigned Shifts](#position-sections-and-unassigned-shifts)).

**More (⋯) on older builds:** Some builds used **More** (⋯) → **Shifts grouping** (submenu) and **Sorting** instead of, or in addition to, the toolbar comboboxes. Prefer the visible **Group by** / **Sort by** controls when present; otherwise open **More** and match **Shifts grouping** / **Sorting** in the latest `browser_snapshot`.

Changing grouping does **not** change **totals** for the same underlying shifts—e.g. **Hourly Cost**, **Total scheduled cost**, and the [schedule ticker](#schedule-ticker) stay aligned with scheduled data for the current day or week.

| Grouping | What you see |
| --- | --- |
| **Person** | Grid label **Person**. Left column groups under **Employees (n)**. **One row per employee** (with position shown on/near the row). People with **no** scheduled hours in scope may still appear with **0** hours. |
| **Position then person** | Grid label **Position then person**. In **weekly** view, a **Shifts** column label may sit between the left labels and the day columns. Left column groups under **each position name (n)** (e.g. **Bartender**). Under each position: **employee rows**, then **Unassigned Shifts**—see [Position sections and Unassigned Shifts](#position-sections-and-unassigned-shifts). |
| **Category then person** | Grid label **Category then person**. Left column groups under **job category (n)** (e.g. **Front of House**), then **employees** under that category—same “then person” idea as position, but the **first** level is **category**, not position name. |
| **Position** | Grid label **Position**. Left column shows **Positions (n)** with **one row per position**; shifts appear on that row and show **who** is working (e.g. name beside the shift). **Not** one row per person—employees with **no** shifts in scope typically **do not** get their own row; the grid is more compact. |

**Sort by** (toolbar combobox) is separate from **Group by** and controls order within the chosen grouping.

## Position sections and Unassigned Shifts

When **Group by** is **Position then person** or **Category then person**, the grid nests under **position** or **category** first, then **people**. For **Person** or **Position** grouping, row structure follows [Group by and sort (toolbar)](#group-by-and-sort-toolbar) instead.

Under each **position** header (typical **Position then person** case), you typically see:

1. **Employee rows** — one row per person assigned to that position on the grid, with shifts on the timeline and **Hours** / **Cost** for the [current view scope](#employee-hours-and-cost-daily-vs-weekly).
2. **Unassigned Shifts** — a **separate row under the same position**, below the employee rows.

**Unassigned Shifts** holds shifts that are **not yet tied to an employee**—they are a pool to **assign later** (e.g. drag or assign flow) to someone on that position.

**Costing:** Shifts sitting only in **Unassigned Shifts** do **not** contribute to **scheduled labour cost** for the day or week—i.e. they do **not** affect figures such as **Hourly Cost**, **Total scheduled cost**, and the [schedule ticker](#schedule-ticker) roll-ups for that scope, because no wage rate is applied until a shift belongs to an employee row.

## Warnings

The Schedule surfaces **warnings** and related conflict signals (overlap, availability, absence/holiday conflict, premium, publish blockers, etc.) in **several places**. Exact **wording** varies by brand and scenario—always **quote the live UI** when recording a result.

### Surfaces to verify (full check)

When validating that warnings appear for a conflicting or risky shift, cover **all** of the following **where the product shows them** for that brand/day:

| Surface | What to look at |
| --- | --- |
| **1. Shift creation / edit modal** | Banners and inline messages **inside** **Create shift** or **Edit shift**: e.g. day/site closure, **Holiday** / absence summary, premium copy, validation, and messages tied to **employee** or **times** (such as unavailability). See [Shift management](./shift-management.md) for the shared modal. |
| **2. Shift block on the timeline** | After save (or when the pill exists): **icons**, badges, tooltips, and accessible names on the **shift pill** in the grid (e.g. **UNPUBLISHED** block with a warning icon). |
| **3. Employee row** | Indicators on the **employee’s schedule row** for the selected day/week (name column, row chrome, **warning count** after Hours / Cost, and row-level lists—labels differ by UI version). See [Grid row and shift (inline)](#grid-row-and-shift-inline) below. |
| **4. Schedule warning aggregate / panel** | The **schedule-level** entry point in the toolbar (icon + **count** beside the **publish** control). **Open** the panel and capture **items that apply to the scenario** (employee, shift, message snippet), not only the number. See [Toolbar warning panel (beside publish)](#toolbar-warning-panel-beside-publish). |

If a surface is **not used** in a given brand or view (e.g. no panel), note **not shown** rather than skipping the check silently.

**Related:** [Other-location (shared) shift overlay](#other-location-shared-shift-overlay) explains cross-location timeline lines; distinguish those from **local** shift pills when asserting overlap.

### Grid row and shift (inline)

- **Daily:** Warnings are scoped to the **selected day**—hover **shift-level** warning icons on shifts, and the **employee row** warning count (after Hours / Cost) for **that day’s** employee-level list.
- **Weekly:** The **employee row** warning count and its list are **collective for the full week**: they roll up warnings from **that employee’s shifts across all days in the week**. Individual list lines may still mention a **specific day** (e.g. “for Friday”) when a warning applies to one day only; other lines may be **week-wide** (e.g. availability for the week).

### Toolbar warning panel (beside publish)

Next to the **primary publish** control in the Schedule toolbar, a **warning control** (icon + **count**) opens a **warnings panel** for the **same scope as the current view**:

| View | Panel scope (typical) |
| --- | --- |
| **Daily schedule** | Warnings for the **selected calendar day** (the panel title often includes that date). |
| **Weekly schedule** | Warnings for the **full business week** shown in the header (start–end range). |

Inside the panel:

- **Group By** (overflow / **⋯** menu in the panel header): choose how rows are **aggregated**:
  - **Warnings** — one row per **warning type** (e.g. **Undefined availability**); **expand** a row to see **which employees** are affected under that type.
  - **Employees** — one row per **employee**; **expand** a row to see **which warning types** apply to that person.
- **Search Employees** — **filters** the list to specific people; it does **not** replace **Group By** (filtering vs grouping are separate).

Use **Group By → Employees** when you need warnings **listed per person** first; use **Group By → Warnings** when you want **counts by warning type** first.

## Employee hours and cost (daily vs weekly)

Each **employee row** has **Hours** and **Cost** columns (same headers in both views; they sit after the shift timeline and before the warning count).

| View | **Hours** | **Cost** |
| --- | --- | --- |
| **Daily** | **Scheduled hours for that employee on the selected day only** (shifts that fall on that calendar day). | **Wage cost for that employee for that same day** (aligned with those hours). |
| **Weekly** | **Scheduled hours for the full business week** for that employee (all their shifts in the week). The UI surfaces this as **weekly** scope (e.g. tooltip text **“Weekly scheduled hours: N hrs”** on the Hours figure). | **Total wage cost for that employee across the full week** (rolled up from their shifts in the week—same “collective week” idea as weekly warnings). |

## Schedule ticker

The **schedule ticker** is the **summary row at the bottom** of the Schedule page (expandable via **^** / **v** on some builds). It displays **schedule data for the current scope**, which follows the **selected view** (daily vs weekly)—same idea as [Employee hours and cost](#employee-hours-and-cost-daily-vs-weekly): **daily** = **that calendar day**; **weekly** = **the full business week** in the header.

**Weekly view:** Between the main grid and the compact ticker, the product may show a **Totals** block with **per-day** columns (Sun–Sat) for **Working Hours**, **Labor Cost**, **Head Count**, **Shifts**, **Guests Forecast**, and **Sales Forecast**, plus a **Total** column—wording and rows follow brand configuration. **Daily** view may omit this or show a slimmer summary; use `browser_snapshot` to match the build under test.

| Topic | Meaning (typical) |
| --- | --- |
| **Sales Revenue** | **Forecasted sales** for that scope—the **day** in daily view or the **week** in weekly view. How to **edit** forecasts (ticker, **Totals** strip, modals, **Copy from**) is in [forecasted sales management](./forecasted-sales-management.md). |
| **Cost** (e.g. **Hourly Cost**, **Total scheduled cost**) | **Scheduled labour cost** for that same day/week, aligned with hours on the grid for that scope. |

**Brand variance:** The ticker may show **additional or different columns** depending on **brand configuration**—not every brand exposes the same set of fields.

Other common ticker fields (e.g. **Total Labor %**, **Head Count**, **Total Hours**, **Total Other Costs**, **TPCH**) typically roll up for **that day** or **that week** according to the view when present. The revenue line may include a **calendar** control to work with the forecast in context.

### Full burden (Schedule costing report)

The control next to **Total scheduled cost** opens the **Schedule costing report** modal called full-burden. Full detail—filters, layout, rows, and editing rules—is in [schedule costing report (full burden)](./schedule-costing-report-full-burden.md). For **forecast entry** (sales/guests) from Schedule and the ticker, use [forecasted sales management](./forecasted-sales-management.md)—that flow is separate from the costing report’s **actuals vs forecasts** editing rules.

## Related

- **Closed / partially closed days** (configure in **Settings** first; grid styling; shift modal **`(Closed)`** or **Partially closed** + window): [Closed days](#closed-days-configured-closed-days) · [shift management — Closed days (shift modal)](./shift-management.md#closed-days-shift-modal)
- Open Schedule: [harri-employer-navigation.md](../navigation/harri-employer-navigation.md)
- [Requests management](../attendance/requests-management.md) (availability, time off, absence, sickness)—how requests are created; this doc covers how they **show on Schedule** when filters allow it
- [scheduling README](./README.md)
- [Shift management](./shift-management.md) (shift dialog **Save** / **Save & Publish**; **Shift Template** field and [brand-level templates](#shift-templates-brand-level))
- [Forecasted sales management](./forecasted-sales-management.md)
- [Schedule costing report (full burden)](./schedule-costing-report-full-burden.md)

