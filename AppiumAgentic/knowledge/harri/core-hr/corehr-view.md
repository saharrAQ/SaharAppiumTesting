# CoreHR — People list view

**Route:** `/core-hr/people-list` (page title: **Harri | CoreHR**).

Minimal outline from UI exploration; expand when you want full procedures.

## Bulk vs single employee

The toolbar **Actions** menu (see [Filters and toolbar](#filters-and-toolbar)) is for **bulk** updates: select **one or more** people on the list, then run the action against that selection. To update **a single** employee (wages, skills, locations, termination, etc.), open their **[employee profile](./employee-profile.md)** from a row (links to `/core-hr/profile-details`) — use the profile tabs and header actions there; do **not** treat **Actions** as the primary path for **one** person.

### General test prerequisites (unspecified data)

When a test case is **generic** and does not name people or seed data, plan ahead so **Actions** has something realistic to work on:

| Situation | What to do |
| --- | --- |
| **Most bulk actions** | Ensure **multiple employees** exist in **All Employees** (create or use existing) so you can select **several** rows and exercise a true bulk flow. |
| **[Update Station Skills](#update-station-skills)** | People need **stations** on their **[employee profile](./employee-profile.md)** first. |
| **[Update Shared Locations](#update-shared-locations)** / **[Unshare Locations](#unshare-locations)** | Seed **shared** location(s) from **Core HR profile** (and meet each section’s **Locations** filter rules) so the list and action are meaningful. |
| **[Update Wages & Positions](#update-wages--positions)**, **[Manage termination](#manage-termination)**, **[Update Permanent Availability](#update-permanent-availability)**, **[Update home location](#update-home-location)** | Besides **multiple employees**, apply each section’s **product** prerequisites (e.g. [pay type](#pay-type-filter-required), [Locations](#locations-filter) where required). |

## List header

- **CoreHR** label.
- **Segment switch** — one active mode at a time (exposes `role="switch"` in the accessibility tree; three **tab** labels inside it).
- **Add New Employee** — starts hire flow (see [create employee](./create-employee.md)).

### All Employees

- Default employee directory: full filter bar (**Employee Status**, **Locations**, **Category/Positions**, **Advanced Filters**, etc.), **Search**, list/tile, **Actions**.
- Grid columns (list view) include **employee name**, **hire date**, **locations**, **positions**, **email**, **phone**, **status**; rows link to `/core-hr/profile-details` (with `user_id` / `brand_id` query params).
- Header may show a selection/count such as `(0/n) employee name` next to the select-all checkbox.

### Admins

- Switches to an **admin roster** (not the same row shape as employees).
- Grid columns: **ADMIN NAME**, **EMAIL**, **PHONE**, **ACTIONS**.
- Rows emphasize **Activate Employment Profile** (and similar actions) for admin-type records rather than the standard employee profile row links.

### Draft Profiles

- Shows **incomplete / draft** hire records.
- Grid columns differ (e.g. **NAME** with a count such as **NAME (4)**), **LOCATION**, **EMAIL**; row actions include **Complete Profile** and **Delete**.
- Filter area is slimmer than **All Employees** (e.g. **Locations** still present in the explored build); when nothing matches, the UI can show a **No Results** empty state with **clear** search.

## Filters and toolbar

Applies most fully to **All Employees**; **Admins** and **Draft Profiles** use different toolbars and columns (see segments above).

- **Column / field scope** (e.g. **All** with dropdown: First Name, Last Name, Email, Phone, Known As, Employee ID, Payroll ID).
- **Search** textbox.
- **Employee Status** (e.g. Active; multi-select incl. Terminated).
- **Locations** — opens the **locations filter** panel (see [§ Locations filter](#locations-filter)); toolbar shows **All Locations** (or the chosen location name after **Apply**).
- **Category/Positions** (e.g. All Positions).
- **Advanced Filters**.
- **Actions** (dropdown) — **bulk** employee updates only. Items are **only enabled / clickable when at least one employee is selected** in the list (row checkboxes or select-all). For **one** employee, prefer opening their **[profile](./employee-profile.md)** rather than using this menu. Observed entries (may vary by permissions or brand); each links to a section below:
  - **Update Station Skills** — [§ Update Station Skills](#update-station-skills)
  - **Update Wages & Positions** — [§ Update Wages & Positions](#update-wages--positions)
  - **Manage termination** — [§ Manage termination](#manage-termination)
  - **Update Permanent Availability** — [§ Update Permanent Availability](#update-permanent-availability)
  - **Update home location** — [§ Update home location](#update-home-location)
  - **Update Shared Locations** — [§ Update Shared Locations](#update-shared-locations)
  - **Unshare Locations** — [§ Unshare Locations](#unshare-locations)
- **View:** **List** | **Tile**.

## Grid (list view)

Describes **All Employees** list mode; other segments replace the grid (see **Admins** / **Draft Profiles**).

- Row **select-all** checkbox; column headers include **employee name** (with sort), **hire date**, **locations**, **positions**, **email**, **phone**, **status**.
- Rows are **links** to profile — URL pattern includes `/core-hr/profile-details` with `user_id` and `brand_id` query params. See [Employee profile](./employee-profile.md) for tabs and sections on the profile page.

## Locations filter

**When:** Click **Locations** on the toolbar (control labeled **All Locations** until a selection is applied).

### Panel controls

- **All | Home | Shared** — segment switch (`switch "All Home Shared"` in the a11y tree). **Home** scopes the tree to **home** locations (relevant for bulk actions that require a **home** context, e.g. **Manage termination**, **Update home location**, **Update Shared Locations** — see [§ Update home location](#update-home-location) and [§ Update Shared Locations](#update-shared-locations)). **Shared** scopes the tree for **shared** assignments; pick **one** nested site for **Unshare Locations** (see [§ Unshare Locations](#unshare-locations)). **All** shows the full location tree without the Home/Shared segment filter.
- **Search** — `searchbox` in the panel filters the **brand / location** tree (not the main employee **Search** on the toolbar).
- **Apply** / **Cancel** — **Apply** commits the selection and closes the panel; **Cancel** dismisses without applying.

### Search and tree

- After typing in **Search**, results show a **breadcrumb-style** row (e.g. GP hierarchy ending in the **brand/location name**). **Click the location name** in that row to load the **full tree** in the panel.
- **First-level list** — parent nodes. Each row has a **checkbox** and a **chevron link** (`Brand `) to **expand** children.

### Expand vs select (important for automation)

- **Expand** a parent (if it has **chevron link beside it it means its a parent or higher**)— click the **chevron link** **not** the row **checkbox**. Clicking the **checkbox** on the **parent** row selects the **parent** location (broader scope).
- **Expanded sub-list** — under an expanded parent, a **second list** appears with **child** locations. To scope the people list to **one** concrete site, use the **checkbox** on the **nested** row you need (DOM may use ids such as `#brand_child_<id>` for nested vs `#brand_<id>` for parent). Selecting a **child** can leave the **parent** checkbox in an **indeterminate** state.

### After Apply

The employee grid reflects employees for the selected location(s); the Locations toolbar chip may show the **chosen location name** instead of **All Locations**.

## Update Station Skills

### General test prerequisites (station skills)

- Selected employees must already have **stations** assigned from their **[employee profile](./employee-profile.md)** (the bulk editor lists **station rows** per person; no stations → nothing useful to update, or users drop out in **Undefined Station Skills**).
- If no suitable users exist, **create one or more employees**, open each **Core HR profile**, assign **stations**, return to the people list, then run **Actions → Update Station Skills**.

**When:** **All Employees** → select one or more people → **Actions** → **Update Station Skills**.

**While open:** URL includes `view=JOB_SKILLS` (e.g. `/core-hr/people-list?view=JOB_SKILLS`). Header / breadcrumb shows **Update Job Title Skills** under CoreHR, with copy about updating skill levels for the selected users.

### Undefined Station Skills (optional step)

If some selected users have **no defined station skills**, the UI shows **Undefined Station Skills**, lists those users, and states they cannot be updated. **Discard** backs out; **Proceed** continues with the **remaining** selected users only (the employee count can drop, e.g. 5 → 3). Add stations from **Core HR profile** if you need those users in scope.

### Editor layout (station skills)

- **Employees (n)** — users still in scope.
- **Columns:** **Location Name** (locations relevant to each row), **Stations** (station name), **Skill level** with levels **1–5** per station row.
- Stations listed per employee reflect assignments from CoreHR / profile context. Each station row has **five** skill-level controls; the active level is reflected in the UI (e.g. `circle active` vs `circle` on the level chip).

### Bulk Apply (header)

In the **Skill level** header row (next to the column label), choose **1–5**, then **Bulk Apply**. That applies the chosen level to **all station rows for all employees** shown in this editor (full matrix), not a single station or person.

### Save (station skills)

**Apply Changes** saves and navigates back to `/core-hr/people-list` (the `view=JOB_SKILLS` query is cleared). A separate toast was not observed in automation; confirmation is primarily **return to the list** after save.

## Update Wages & Positions

### General test prerequisites (wages & positions)

- For a **generic** bulk test, ensure **multiple employees** exist in the directory (create or pick existing) so you can select several rows.
- Still apply **[§ Pay type filter](#pay-type-filter-required)** before opening this action.

**When:** **All Employees** → select one or more people → **Actions** → **Update Wages & Positions**.

### Pay type filter (required)

This bulk action expects a **pay type** to be set on the list **before** opening it:

1. **Advanced Filters** → add the **Pay Type** filter → **Select Pay Type** → choose **Hourly**, **Salaried**, or **Shift based** (as offered).
2. **Done** on the Pay Type chip, then **Apply** on the advanced filters panel.

If you open **Update Wages & Positions** without this, the app can show **Paytype Filter Required**, explaining that you must select a pay type from the **paytype filter** and select users for the action. **Okay** dismisses the dialog.

### While open (wages and positions)

- URL includes `view=WAGES_AND_POSITIONS` (e.g. `/core-hr/people-list?view=WAGES_AND_POSITIONS`).
- Breadcrumb / title area: **Update Wages/Positions** under CoreHR.

### Editor layout (wages and positions)

- **Employees (n)** — selected users still in scope.
- **Location name** per employee block.
- Under each employee: **Position** rows showing the current position label and existing wage (e.g. `$10.00`), plus:
  - **New Hourly Rate** — **$** + numeric **spinbutton**
  - **Effective date** — textbox (placeholder pattern **MMMM DD, YYYY**) + date picker control
- **+ Add Position** adds another position row for that employee where the UI allows it.

### Bulk Apply (header row)

In the **Position** column header (aligned with **New Hourly Rate** and **Effective date**), enter:

- the **New Hourly Rate** value, and  
- the **Effective date**,

then click **Bulk Apply**. That copies those values into the **New Hourly Rate** and **Effective date** fields for **all listed employees** on this screen (for that bulk row / primary position row in the explored layout)—not a single row only.

### Save (wages and positions)

- **Apply Changes** — persist and return to `/core-hr/people-list` (the `view=WAGES_AND_POSITIONS` query is cleared).
- **Discard** — abandon without saving (behavior as implemented in-app).

## Manage termination

### General test prerequisites (termination)

- For a **generic** bulk test, ensure **multiple employees** exist so you can select several rows (in addition to any location scoping below).

**When:** **All Employees** → (optionally filter by **location** — see [§ Locations filter](#locations-filter)) → select one or more employees → **Actions** → **Manage termination**.

**Prerequisite (location-scoped termination):** For flows that terminate **for a specific location**, set **Locations** → **Home** → **Search** → pick the **nested** location row (not only the parent) → **Apply** before selecting employees. The terminate screen copy references the active location (e.g. *You’re about to terminate employees from [location name]*).

### While open (termination)

- URL includes `view=TERMINATE_EMPLOYEES` (e.g. `/core-hr/people-list?view=TERMINATE_EMPLOYEES`).
- Breadcrumb: **Terminate employees** under CoreHR.

### Main form

- **Selected employees (n)** — list with initials, name, position; **remove** (trash) per person.
- **Manage termination** — intro line; may include copy such as *You’re about to terminate employees from [location name]* when a location context applies.
- **Termination date** — `MMMM DD, YYYY` + calendar control.
- **Termination reason** — combobox (**Select Reason**), searchable. Observed reasons include: *Attendance, Back to School, Brand Standards Violation - Food Safety Review, Brand Standards Violation - Imminent Health Risk, Contract End, Deceased, Giving Away Product, Insubordination, Invalid New Hire, Involuntary, Mishandling Co Funds, Moved, Never Started, New Job, No call no show, No-show, Not enough hours, Other, Poor Performance, Quit, Reduction in Force, Retirement, Seasonal, Store CLOSED, Store SOLD, Theft Cash, Transfer out of Corp, Unable to Produce OB Documentation, Violation of Company Policy, Voluntary, Walked out on Shift, Work Visa Expired*.
- **Add notes (Optional)** — free text (*Provide more info…*).
- Note: *Only requests that are before the termination date remain effective*.
- **Discard** — exit without submitting.
- **Terminate** — opens **Confirm termination** (see below).

### Confirm termination (dialog)

- **Heading:** **Confirm termination**.
- Summary: employee count, effective date, short text that records update for **this location**.
- **Choose what you want to do with the employee’s remaining shifts:** (pick one **radio**)
  - **Delete the shifts**
  - **Unpublish and unassign all shifts**
  - **Publish and unassign all shifts**
- **Enter “Terminate” to confirm** — type the word `Terminate` exactly (enables **Confirm**).
- **Close** — dismiss dialog.
- **Confirm** — submit termination (destructive).

### Termination summary

After a successful **Confirm**, the UI shows **Termination summary** (may briefly show loading), then a success state such as **n employees terminated**, a list of affected people, and **Okay**. **Okay** returns to `/core-hr/people-list` (query cleared).

## Update Permanent Availability

### General test prerequisites (permanent availability)

- For a **generic** bulk test, ensure **multiple employees** exist so you can select several rows.

**When:** **All Employees** → select **one or more** employees → **Actions** → **Update Permanent Availability**.

### Locations filter — not a prerequisite

Unlike other bulk actions that depend on a **Home** or **Shared** scope (e.g. [§ Update home location](#update-home-location), [§ Update Shared Locations](#update-shared-locations), [§ Unshare Locations](#unshare-locations)), **Update Permanent Availability** does **not** require choosing **Home** in the [§ Locations filter](#locations-filter), and it does **not** require **any** location filter at all. The default **All Locations** list is valid: open the action from **All Employees** with the usual selection and proceed.

You may still use **Locations** (any segment or sites you like) **as a convenience** to narrow the list and **find users faster** — that is optional scoping for the directory, not a product rule for this action.

### While open (permanent availability)

- URL includes **`view=UPDATE_AVAILABILITY`** (e.g. `/core-hr/people-list?view=UPDATE_AVAILABILITY`).
- Breadcrumb / header title: **Add new availability** (wording may differ slightly from the **Actions** menu label **Update Permanent Availability**).

### Main form — add permanent availability (bulk)

Intro (under the header):

- **Add new availability** (heading)
- **Add the selected employees' permanent availability one by one** — copy for the selection (**Selected employees (n)** on the same screen).

**Selected employees (n)** — initials, name, and position per selected person. There is **no** separate **Select Employee** step here (contrast with **Requests → Availability** [new request](../attendance/requests-management.md#new-request-add-new-availability)): employees are already chosen from the people list.

### Required sequence before submit (automation)

The bulk copy says employees are added **one by one**. For **each** person in that sequence, the product expects a **complete** availability definition before you advance or finish:

| Step | What to do |
| --- | --- |
| 1 | **Starts on** — set the start date / week anchor with the **Starting** control (calendar). Skipping this can surface validation such as **Enter a start date.** |
| 2 | **Set** — choose **Available** or **Unavailable** (controls what you paint). |
| 3 | **Paint slots on the weekly grid** — use **click-drag** along the **day rows** under the hour timeline to create real **painted** segments (see [Painting slots](../attendance/requests-management.md#painting-slots)). Relying only on left-column **… All day** shortcuts **without** visible painted bands on the hour grid can still leave the grid effectively “empty” for validation: the UI may block with a modal such as **Add availability slots** / *To make an availability request, first add your availability slots.* |
| 4 | **Then** use **Submit and Next** (moves to the next selected employee) or the final submit action when the last employee is done — not before step 3 is satisfied. |

**Why automation can “get stuck” here:** clicking **Submit and Next** after setting **Starts on** but **without** painting the hour strip (or before painted slots appear in the grid) triggers that **Add availability slots** error. **Fix:** set **Starts on**, paint at least one valid slot range on the grid (per the scenario), verify segments in the day rows, **then** submit.

### Same weekly grid as Requests → Availability

The **timeline + day rows**, **Available / Unavailable** painting model, **Clear**, **Add week 2**, and submit expectations match the **Add New Availability** / permanent flow documented under **Requests → Availability**. Use that doc for automation detail and test design:

| Topic | In [Requests management — Availability](../attendance/requests-management.md#availability) |
| --- | --- |
| Flow steps (permanent, **Starts on**, **Set**, paint, verify, **Submit**) | [New request (“Add New Availability”)](../attendance/requests-management.md#new-request-add-new-availability) |
| Hour strip + seven day rows, `data-id` / **grid-container** | [Weekly grid and day mapping](../attendance/requests-management.md#weekly-grid-and-day-mapping) |
| Click-drag painting, empty grid vs **Submit** | [Painting slots](../attendance/requests-management.md#painting-slots) |
| Checklist before submit | [Pre-submit verification](../attendance/requests-management.md#pre-submit-verification) |
| Resize slot end times | [Fine-tuning end times (resize)](../attendance/requests-management.md#fine-tuning-end-times-resize) |
| **Add week 2**, two-week repeat semantics | [Two-week pattern (“Add week 2”)](../attendance/requests-management.md#two-week-pattern-add-week-2) |
| Illustrative ranges (e.g. overnight, **All day**) | [Examples (reference)](../attendance/requests-management.md#examples-reference) |

**CoreHR-specific notes**

- **Route / shell:** this screen lives on **`/core-hr/people-list?view=UPDATE_AVAILABILITY`** (not **`/availability-requests`**). Entry is **Actions → Update Permanent Availability**, not **Requests → Availability → New Request**.
- **Reason (Optional)** — free-text field on this bulk screen; align with the test case when you need audit text.
- **Starts on** — week-based control (**Starting** textbox, week navigation, info ****). Treat like **Starts on** / week anchor in the Requests permanent flow.
- **Discard** — exits without saving (Requests flows may use **Close** on a modal; behavior is the same intent).

**Availability grid (summary)** — one horizontal **hour** timeline (brand BD hours) and **seven day rows** (brand BW order). Paint by **click-dragging** along the **day row** under the timeline; **Submit** usually requires **painted** slots (see [Painting slots](../attendance/requests-management.md#painting-slots)). Left-column **… All day** labels are shortcuts for full-row coverage where offered; slot text **inside each day row** remains the source of truth per [Weekly grid and day mapping](../attendance/requests-management.md#weekly-grid-and-day-mapping).

### Footer actions (permanent availability)

- **Discard** — exit without saving.
- **Submit and Next** — save availability for the **current** employee in the one-by-one flow and advance to the next selected person (button label observed in CoreHR bulk flow).
- Final confirmation — when all selected employees are processed, the flow completes and returns toward the people list (exact final button label may match **Submit** or a close **Done**-style control depending on build; treat **Submit and Next** as the per-employee gate).

## Update home location

### General test prerequisites (home location)

- For a **generic** bulk test, ensure **multiple employees** exist who will appear after you apply the **single home** [Locations filter](#prerequisite-home--single-location-home-location-context) below (create or use existing).

**When:** **All Employees** → select **one or more** employees (row checkboxes and/or **select-all**) → **Actions** → **Update home location**. The same **Transfer** form applies to **everyone in the selection** — one destination, one effective date, and one transfer option for the whole bulk set.

### Prerequisite: Home + single location (home location context)

Before opening this action, set the people list to a **single home location** using the [§ Locations filter](#locations-filter):

1. Open **Locations** on the toolbar.
2. Switch the panel to **Home** (not **All** or **Shared**).
3. Expand parents with the **chevron** as needed; select **one** concrete site with the **checkbox** on the **nested** row (see [Expand vs select](#expand-vs-select-important-for-automation)). Avoid relying on a **parent-only** checkbox if you need one specific home site.
4. Click **Apply**.

Until this is set, you may not have the right **home** context for the transfer. After **Apply**, the Locations chip should reflect that single location (e.g. a brand/site name) and the grid only lists employees in scope for that home.

### While open (home location)

- URL includes `view=HOME_LOCATION` (e.g. `/core-hr/people-list?view=HOME_LOCATION`).
- Breadcrumb: **Update home location** under CoreHR.
- Brief loading state may appear: **Loading transfer info…** / **Hold tight…**

### Main form — transfer (bulk)

Intro block:

- **Transfer to a new location**
- Explains that you are transferring employees to a new location and that **existing or scheduled transfers and shares** may be affected.

**Selected employees (n)** — summary list for **all** selected people (initials, name, position). The count **n** matches the bulk selection from the list.

**Transfer to location** — combobox (**Select location**); choose the **destination** home location from the dropdown (options depend on brand/hierarchy).

**Effective date** — textbox (placeholder pattern **MMMM DD, YYYY**) + calendar control.

**Choose a transfer option** — pick one **radio**:

| Option | Meaning (UI copy) |
| --- | --- |
| **Transfer and remove from home location** | Employees transfer on the specified date; they are **removed** from the current home location and its schedule. |
| **Transfer and keep as shared** | Employees transfer on the effective date; they **remain shared** with their previous location. |

### Footer actions (home location)

- **Discard** — exit without submitting (returns toward the people list; query behavior as implemented in-app).
- **Transfer** — submit the bulk home-location transfer for all listed selected employees.

## Update Shared Locations

### General test prerequisites (shared locations)

- For a **generic** test, you may need **several employees** with a sensible **home** context, and **shared** location(s) assigned from their **[employee profile](./employee-profile.md)** first so the scenario is realistic; then use **Actions → Update Shared Locations** to add or adjust an **additional** shared site in bulk (subject to the Home filter below).

**When:** **All Employees** → select **one or more** employees → **Actions** → **Update Shared Locations**. The form applies to **all** selected employees in one bulk operation.

### Prerequisite: Home + single location (shared locations context)

Use the same setup as [§ Update home location](#update-home-location) — **Locations** → **Home** → select **one** nested home site → **Apply** (see [§ Locations filter](#locations-filter) and [Expand vs select](#expand-vs-select-important-for-automation)). This pins the list to a single home context before you add or adjust **shared** locations for the selection.

### While open (shared locations)

- URL includes `view=SHARE_LOCATION` (e.g. `/core-hr/people-list?view=SHARE_LOCATION`).
- Breadcrumb: **Update shared location** (sentence case in the explored build) under CoreHR.

### Main form — add shared location (bulk)

Block title and copy:

- **Add new location**
- **You’re about to add a new location**

Fields:

- **Location name** — combobox / dropdown (**location** placeholder in the tree); pick the **additional** location to share (options depend on brand; e.g. sibling sites under the hierarchy).
- **Start date** — textbox (**MMMM DD, YYYY**) + calendar control.
- **End date (optional)** — textbox (**MMMM DD, YYYY**) + calendar control.

### Footer actions (shared locations)

- **Discard** — exit without saving.
- **Add** — submit adding the shared location for all **Selected employees (n)**.

**Selected employees (n)** — same pattern as other bulk screens: initials, name, and position for each selected person.

## Unshare Locations

### General test prerequisites (unshare)

- Same idea as **[Update Shared Locations](#update-shared-locations)**: employees must **already have** a **shared** location you can end. For a **generic** test, **add users** (or use existing), assign **shared** location(s) from **Core HR profile** as needed, **then** scope the list with **Shared** + one site (below) and run **Actions → Unshare Locations**.

**When:** **All Employees** → select **one or more** employees → **Actions** → **Unshare Locations**. The **End date** and **Unshare** action apply to **all** selected employees for the **shared** location in context.

### Prerequisite: Shared + single location in the Locations filter

1. Open **Locations** on the toolbar.
2. Switch the panel to **Shared** (not **Home** or **All**).
3. Expand parents with the **chevron** as needed; select **one** concrete site with the **checkbox** on the **nested** row you need (same mechanics as [Expand vs select](#expand-vs-select-important-for-automation)). Example: under **Enterprise II**, the **Ent II - Child** row uses a distinct checkbox from the nested **Enterprise II** row — match the site where employees have the **shared** assignment you want to remove.
4. **Apply**.

The grid should list employees who have that location as **shared** at that site (e.g. a **+n** indicator on the row’s locations column may appear alongside their home brand). If the nested site has **no** shared employees, the list can show **No Results Found** — pick a different single **Shared** site or adjust data.

### While open (unshare locations)

- URL includes `view=UNSHARE_LOCATION` (e.g. `/core-hr/people-list?view=UNSHARE_LOCATION`).
- Breadcrumb: **Unshare location** under CoreHR.

### Main form — remove shared location (bulk)

- **Remove shared location**
- Intro line names the active shared site, e.g. *You’re about to remove employees from [location name]*.

**Selected employees (n)** — initials, name, position per selected person.

- **End date** — textbox (**MMMM DD, YYYY**) + calendar control (when the unshare takes effect).

### Footer actions (unshare locations)

- **Discard** — exit without submitting.
- **Unshare** — submit removing the shared location for all **Selected employees (n)** as of the end date.

