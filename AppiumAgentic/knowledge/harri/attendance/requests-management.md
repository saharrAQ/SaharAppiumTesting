# Requests management

Consolidated place to document **attendance-related request types** as you expand testing and product notes. Shell navigation and per-area summaries live in [README](./README.md).

Add detail **under each heading** below; keep one canonical subsection per type so the file stays easy to scan.

For each **New request** / create flow below, **Form fields** tables are the canonical field reference. **Typical flow** paragraphs (and linked subsections such as painting or calendars) describe **order, verification, and edge cases**—they do **not** repeat the same field list.

In those tables, **Required before submit** means the control must be satisfied (or the modal must allow submit) for a typical successful save—**Yes**, **No**, or **Conditional** (depends on toggles, absence/sickness reason, or what the UI exposes). Confirm blocking validation in-app when unsure.

## Terminology: time off vs absence

- **Time off** and **Absence** are **different** request types in the shell: different menu entries (`Time off` vs `Absence`), routes, and forms. Do not treat them as interchangeable.
- In this file and in test language, **absence** means the **Absence** request flow ([Absence](#absence))—not time off.
- **Holiday** in product and test scenarios usually means one of: an **Absence Reason** value (e.g. **Holiday** on **New Absence Request**), **holiday / annual leave plan** and balances under CoreHR or absence details (UK often says **Holiday**; **Republic of Ireland–oriented** builds often say **annual leave** for the same ideas), or **account WFM leave settings** ([Holiday and absence settings](./holiday-absence-settings.md)). It does **not** mean the **Time off** request screen unless the test case explicitly names **Time off** and that flow.

## Schedule reflection (absences and time off)

**Approved Absence and Time off requests do not add an employee to the Schedule.** If the person is **not** on the schedule grid for that week in the correct **position** row, **no** absence/holiday/time-off marker appears there for those dates—even when the request exists and is approved (you may still see messaging such as the employee *not being added to the schedule* for that period).

**Creating the request does not require** the employee to already be on the schedule. You can submit and approve **Absence** or **Time off** first, then open **Schedule** to check the outcome.

To **see** time away on **Schedule**, the employee **must appear on the grid** for that week in the right **position**—but that can happen **when you verify**, not necessarily before the request:

1. Open **Schedule** for the same brand and dates as the request.
2. If the person is not on a row yet, **add them** for that week/position (e.g. **+** on the position row → add employees; see [build-schedule — Add employee to a position](../scheduling/build-schedule.md#add-employee-to-a-position)).
3. **Then** approved **Absence** or **Time off** typically **reflects** on that row for the covered dates (exact visuals depend on configuration and view).

**Tests and agents:** You may **create/approve the request first**, then go to **Schedule** and **add the employee to the grid if needed** before asserting reflection—order is flexible as long as the assertion happens on a row where the person is scheduled.

---

## Availability

Employee **availability** requests (when someone is available or unavailable) are created from **Requests → Availability** (see [Attendance README](./README.md#availability) for shell placement). Use your environment base URL (from `HARRI_EMPLOYER_URL`); the list view is typically `**/availability-requests` (for example with list filters such as pending approval). Relying on a path like `**/availability` alone may **404**—prefer the requests route or menu navigation.

### Availability requests list (page)

The **Availability Requests** screen is the hub for browsing and acting on availability submissions. In the shell it appears under **Requests → Availability**; the route is commonly `**/availability-requests` (page title is often **Harri | Requests**).

**Toolbar and global controls**

- **Sort by** — order the list; typical options include **Last Updated**, **Starting Date**, and **Request Date** (on-screen label may be **SORT BY**, **Sort By**, or **Sort by** depending on build).
- **More Filters** — opens additional filter criteria beyond the status tabs (use when a test case needs a narrower slice of rows).
- **New request** — starts the **add availability** flow (employee selection, permanent/temporary, grid painting, submit); see [New request](#new-request-add-new-availability) below. Toolbar label may read **New Request** on some builds.

**Status tabs (request pipeline)**

Tabs filter which requests appear in the table. The UI shows **counts in parentheses** on relevant tabs (e.g. how many are awaiting approval or approved). Typical tabs:

| Tab | Purpose |
| --- | --- |
| **All** | Every availability request in scope for the current context. |
| **Awaiting approval** | Requests pending a manager approval. |
| **Approved** | Requests that were approved (includes who approved and when). |
| **Rejected** | Requests that were rejected. |

The address bar may reflect the active filter via query parameters (for example a `status=` value such as pending-approval vs approved—**treat the tab selection as the source of truth** for what you are viewing).

**Table (list columns)**

The main grid is labeled with column headers such as **EMPLOYEE**, **STARTS ON**, **ENDS ON**, **DAYS**, **REASON**, and **ACTIONS**. Rows summarize each request: employee identity, submit/submitter lines, start and end (or **Permanent** where applicable), a compact **weekday strip** (e.g. SUN–SAT), approval or rejection copy (e.g. **Approved** / **By You on …**), and **ACTIONS** for row-level operations (exact buttons depend on **status** and **permissions**).

**Expanded row detail**

**Clicking a row** expands it **inline** (same page) to show the full **availability** breakdown for that request: weekly totals (e.g. total availability hours and total unavailability hours per week), the **timeline + day rows** (hour labels and per-day **Available** / **Unavailable** segments, including **(All Day)** where used), and the same approval metadata visible in the collapsed row. Use this when validating painted slots or approval text without opening a separate route.

### List actions and controls (summary)

Use this as a checklist for automation and test design; exact controls may vary slightly by brand or role.

| Area | What you can do |
| --- | --- |
| **Sort** | Re-order rows by **Last Updated**, **Starting Date**, or **Request Date**. |
| **More Filters** | Narrow the list beyond status alone. |
| **New request** | Create a new availability request (opens the add flow). |
| **Status tabs** | Switch among **All**, **Awaiting approval**, **Approved**, and **Rejected** to match the scenario. |
| **Row** | **Expand** to inspect full grid and totals; use **ACTIONS** for whatever the product offers on that row (e.g. approve/reject when pending; view/edit depending on state—confirm in-app). |
| **Approval path** | On **Awaiting approval**, managers typically **approve** or **reject** from the row or expanded area as the UI presents it; after a decision, the request moves to **Approved** or **Rejected**. |

### New request (“Add New Availability”)

**Form fields**

| Field / area | Control | Required before submit | Notes |
| --- | --- | --- | --- |
| **Employee** | **Select Employee** | Yes | Search/list as the UI provides. |
| **Request type** | **Permanent** / **Temporary** | Yes | With **Starts on** (date picker) when applicable. |
| **Starts on** | Date picker | Conditional | Typically required when **Temporary** (confirm in-app). |
| **Mode** | **Available** / **Unavailable** | Yes | Controls what you paint on the grid. |
| **Weekly grid** | Timeline + seven day rows | Yes | Paint slots by click-drag (see [Painting slots](#painting-slots)); submit expects painted slots. |
| **Week 2** | **Add week 2** (optional) | No | Two-week pattern that repeats for the period (see [Two-week pattern](#two-week-pattern-add-week-2)); only when needed. |
| **Primary action** | **Submit** | — | Typically fails validation if required slots are not painted. |

**Typical flow:** From the Availability requests page, open **New request**, complete fields per the table, then **paint** the grid ([Painting slots](#painting-slots)). Run [Pre-submit verification](#pre-submit-verification); only **Submit** when the grid matches the test case—use **repaint**, **Clear**, or [resize](#fine-tuning-end-times-resize) as needed; **do not** submit a guessed pattern as success.

### Weekly grid and day mapping

The modal shows a **single horizontal timeline** of hour labels (it reflects the brand BD hours). Under that, one **stacked week grid** contains **seven day rows (Days arrangement is based on brand BW configuration)**, one per weekday:

- Each day is an **item** with `type="day"` and `data-id` **from** `"0"` **to** `"6"`.
- Painting and slot text are **per `data-id` row** inside the shared `.grid-container`, not per separate “All day” link rows in the left column. Treat the **slot labels inside each day row** as the source of truth for that day.

### Painting slots

- Slots are painted by **click-dragging** along the correct **day row** (the `.slots-row` for that day’s `data-id`), using the **same X positions** as the hour labels at the top of the grid.
- **Submit** expects **painted** availability on the grid; an empty grid usually does not submit successfully.
- The UI often snaps to **coarse time steps** (for example ~15-minute increments), so the **first** drag may land a few minutes away from the exact hour boundary.

### Pre-submit verification

Before clicking **Submit**, **confirm the modal matches what the test case specifies**—not an approximate or partial pattern.

**Checklist (adapt to the scenario):**

- **Weekdays:** Count and identity—e.g. “three days a week” means **three** distinct day rows show the intended **Available** or **Unavailable** coverage. Use the **visible weekday labels** next to each row in the modal; **do not** assume a `data-id` number maps to a given weekday without checking those labels (mapping follows brand **business week** configuration; see [Weekly grid and day mapping](#weekly-grid-and-day-mapping)).
- **Hours / bands:** For each day that should be available (or unavailable), the **painted slot labels** (start/end times) and the **timeline** should align with the scenario (e.g. eight hours per day). If the UI snapped to **8:45am–5pm** instead of **9am–5pm**, decide per the test case whether that is acceptable or use [resize](#fine-tuning-end-times-resize) / repaint.
- **Mode:** **Available** vs **Unavailable** matches the scenario for each segment.
- **Two-week flows:** If **Add week 2** is in scope, verify **WEEK 1** and **WEEK 2** independently before submit.

If anything is wrong or the grid was empty/reloaded mid-flow, **fix it in the modal** and re-verify. If the scenario’s target **cannot** be matched (validation, locked grid, wrong week), **stop**, report what blocked you, and **do not** submit a substitute pattern—consistent with honoring explicit dates and periods in tests.

### Fine-tuning end times (resize)

If the displayed start/end times are slightly wrong compared to the timeline, **adjust the end** by dragging from the **right edge of the slot**:

- Each painted block exposes a **right resize handle** (resize-right on the slot).
- **Drag that handle horizontally** along the same day row to move the **end time** earlier or later until it matches the header timeline (for example nudging the end to **7pm** or **2am**).

### Two-week pattern (“Add week 2”)

Use **Add week 2** when you need **different availability in two consecutive weeks**, then have that **two-week block repeat** for the rest of the request period.

- The modal gains **WEEK 1** and **WEEK 2** sections, each with its own **Available / Unavailable**, **Clear**, and the same kind of **weekly grid** (timeline + day rows). Week 2 also exposes **Delete Week** if you need to remove the second week.
- Paint **week 1** and **week 2** independently so they can **differ** (availability variance across the two weeks).
- The product copy states that **weeks 1–2 reoccur** for the **whole** availability request period—i.e. the pattern is **two weeks on, then the same two weeks repeat**, not a single week copied forever.

### Examples (reference)

These are **illustrative** ranges; always match the test case:

- **Sunday:** e.g. 9:00–19:00 (align drag to the **9a** and **7p** region of the strip).
- **Overnight (e.g. Tuesday):** e.g. 13:00–02:00 next calendar day—drag across the **1p** area through the night portion of the strip to the **2a** region (may require one continuous drag or multiple segments depending on UI behavior).
- **All day:** use the **All day** control for that weekday if the product offers it, or span the full **8a–7a** cycle for that row as appropriate.

---

## Time off

Employee **time off** requests are created from **Workforce Management → Requests → Time off** (see [Attendance README](./README.md#time-off) for menu placement). In many shells the **Requests** group is **not** visible until **Workforce Management** is expanded. Use your environment base URL (`HARRI_EMPLOYER_URL`); the list view route is `**/time-off` (page title is often **Harri | Requests**). A path like `**/time-off-requests` may **not** resolve correctly (error / missing page)—prefer `**/time-off` or menu navigation. This is **not** the [Absence](#absence) flow—see [Terminology](#terminology-time-off-vs-absence).

### Time off requests list (page)

The **time off requests** screen is the hub for browsing and acting on time off submissions. The page heading is shown as **time off requests +** (exact casing matches the UI).

**Toolbar and global controls**

- **Sort by** — order the list; options include **Last Updated**, **Starting Date**, and **Request Date** (same pattern as availability requests; on-screen label may vary).
- **More Filters** — **Category**, **Position**, **Employee** (multi-select lists with **Clear Selection** where offered), **Starting Date** (calendar), and **Reset**.
- **New request** — opens the **New Time Off Request** modal (employee, dates, optional times, reason); see [New request](#new-request-new-time-off-request) below.

**Status tabs (request pipeline)**

Tabs filter which requests appear in the table. Unlike **Availability**, there is typically **no** separate **All** tab—only:

| Tab | Purpose |
| --- | --- |
| **Pending** | Requests awaiting the manager approval. |
| **Approved** | Approved requests. |
| **Rejected** | Rejected / Deleted requests. |

### Time off: list actions and controls

Use this as a checklist for automation and test design; exact controls may vary slightly by brand or role.

| Area | What you can do |
| --- | --- |
| **Sort** | Re-order rows by **Last Updated**, **Starting Date**, or **Request Date**. |
| **More Filters** | Narrow by **Category**, **Position**, **Employee**, and **Starting Date**; use **Reset** to clear panel filters. |
| **New request** | Open **New Time Off Request** to add a submission. |
| **Status tabs** | Switch among **Pending**, **Approved**, and **Rejected** to match the scenario. |
| **Row** | Use **ACTIONS** for **View** / **Delete** (and any other controls shown) per row state and role. |

### New request (“New Time Off Request”)

**Form fields**

| Field | Control | Required before submit | Notes |
| --- | --- | --- | --- |
| **Employee** | **Select employee** | Yes | Search/list as the UI provides. |
| **Start Date** | Date picker | Yes | Often displayed like **Apr 01, 2026**; validation may show **Start date is required**. |
| **End Date** | Date picker | Yes | Validation may show **End date is required**. |
| **All Day** | Checkbox | No | When checked, **From** / **Until** are disabled; full-day coverage across the range. |
| **From** | Time | Conditional | Required when partial-day times apply (**All Day** off and UI enables times—confirm in-app). |
| **Until** | Time | Conditional | Same as **From**. |
| **The reason for the request** | Free text | No* | *Confirm in-app if your brand treats reason as mandatory. |
| **Actions** | **Save** / **Close** | — | **Save** may show a saving state; **Close** dismisses without saving. |

**Typical flow:** From the time off requests page, open **New request**, complete fields per the table (set dates before partial times when **All Day** is off), enter **Save** or **Close**.

---

## Absence

Employee **absence** requests are created and managed from **Workforce Management → Requests → Absence** (see [Attendance README](./README.md#absence) for menu placement). Use your environment base URL (`HARRI_EMPLOYER_URL`); the list view route is commonly `**/absence-requests` (page title is typically **Harri | Requests**). Prefer menu navigation or this route rather than guessing alternate paths. Words like **holiday** or **absence** in scenarios refer here (and to related holiday plans)—not to [Time off](#time-off); see [Terminology](#terminology-time-off-vs-absence).

### Prerequisite: Holiday absence reason

When creating an absence request with **Absence Reason** = **Holiday**, the **employee must have an effective leave plan assigned** (UK: **holiday** plan; Ireland: **annual leave** plan — same prerequisite, different UI strings) in **CoreHR** on **`tab=absences`** ([Employee profile leave area](../core-hr/employee-profile.md#holiday-absences-sub-tab)) before the request flow can succeed. Without a plan, validation may block submission or balance / accrual controls may not appear. **Assign the plan in CoreHR first** when setting up the test, unless the test case explicitly targets the error or empty-state path.

### Absence requests list (page)

The **Absence Requests** screen is the hub for browsing and acting on absence submissions. The page heading is shown as **Absence Requests** (exact casing matches the UI).

**Toolbar and global controls**

- **Sort by** — order the list; options include **Last Updated**, **Starting Date**, and **Request Date** (same pattern as availability and time off requests).
- **More Filters** — opens filters beyond the status tabs; see below.
- **New request** — opens **New Absence Request** (employee, dates, absence reason, Absence Pay Entitlement, manager notes when required for the chosen reason, optional documents); see [New request](#new-request-new-absence-request) below. The control may appear **disabled** briefly while the list is loading.

**Status tabs (request pipeline)**

Tabs filter which requests appear in the table. There is **no** separate **All** tab—only:

| Tab | Purpose |
| --- | --- |
| **Awaiting approval** | Requests pending manager approval (counts shown in parentheses). |
| **Approved** | Approved requests. |
| **Rejected** | Rejected, deleted, withdrawn, or otherwise non-approved terminal states. |

The address bar may reflect the active tab via query parameters (e.g. `active_tab=awaitingApproval`, `active_tab=approved`, `active_tab=rejected`)—**treat the tab selection as the source of truth** for what you are viewing.

**More Filters (panel)**

When expanded, typical controls include:

- **Filter By** — **All Categories** (same idea as time off’s category filter), **All Positions**, **All Employees** (multi-select with **Clear Selection** where offered).
- **Filter By** — **All Reasons** — absence-specific reasons (e.g. configured leave types such as **Holiday**, **Maternity Leave**; exact list is brand/configuration-dependent).
- **Time period** — **From** and **To** date fields (placeholder style **MMM DD, YYYY**).
- **Reset** — clears the panel filters.

**Table (list columns)**

Column sets **differ by tab** (unlike a single static grid for all statuses):

| Tab | Typical columns |
| --- | --- |
| **Awaiting approval** | **Employee**, **Start Date**, **End Date**, **Absence Reason**, **Duration**, **Employee Notes**, **Actions** |
| **Approved** | **Employee**, **Start Date**, **End Date**, **Absence Reason**, **Duration**, **Paid**, **Manager Notes**, **Actions** |
| **Rejected** | **Employee**, **Start Date**, **End Date**, **Absence Reason**, **Duration**, **Status**, **Rejection Reason**, **Actions** |

**Row metadata (Employee column)**

Secondary lines vary by state, for example **Submitted on …**, **Added on …**, **Approved By …**, **Rejected By …**, **Deleted By …**, **Withdrawn By …**—use the exact strings shown for assertions.

**Approved** list may offer **load more** at the bottom when the result set is long.

### Absence: list actions and controls

Use this as a checklist for automation and test design; exact controls may vary slightly by brand or role.

| Area | What you can do |
| --- | --- |
| **Sort** | Re-order rows by **Last Updated**, **Starting Date**, or **Request Date**. |
| **More Filters** | Narrow by **Category**, **Position**, **Employee**, **Reason**, and **Time period**; use **Reset** to clear panel filters. |
| **New request** | Open **New Absence Request** to add a submission. |
| **Status tabs** | Switch among **Awaiting approval**, **Approved**, and **Rejected** to match the scenario; expect **different table columns** per tab. |
| **Row** | Use **View** to open the details modal. On **Awaiting approval**, the row **overflow** menu may offer **Approve** and **Reject** in addition to the full detail flow. |
| **Approval path** | From **View** on a pending request, managers typically complete **Manager Notes** (when required), adjust accrual/deduction if the UI presents it, then **Approve** or **Reject**—confirm labels in-app for your role. |

### New request (“New Absence Request”)

**Form fields**

| Field | Control | Required before submit | Notes |
| --- | --- | --- | --- |
| **Employee** | **Select Employee** | Yes | Picker may include **Search...** and a scrollable list. |
| **Start Date** | Calendar (**read-only** field — click to open) | Yes | **MMM DD, YYYY**; use calendar, do not type (`h-simple-calendar` — see **Automation hints (minimal)** below). |
| **End Date** | Calendar (**read-only** field — click to open) | Yes | Same as start date. |
| **Absence Reason** | **Select Reason** | Yes | Configured reasons (e.g. **Holiday**); **Clear Selection** when multi-select. **Default when unspecified:** **Holiday** — see [Prerequisite](#prerequisite-holiday-absence-reason). |
| **Absence Pay Entitlement** | **Select Pay Entitlement** | Conditional | Brand / configuration-dependent; required when the UI exposes it and blocks **Add** until set—confirm in-app. |
| **Manager Notes** | Expandable text | Conditional | **Yes** when the label shows **Manager Notes (Required)** (e.g. some reasons such as **Holiday**); otherwise optional. |
| **Current Year's Holiday Plan** / **Annual Leave Plan** / balances | Read-only / expandable | No | May appear for reasons such as **Holiday**—informational / context; Ireland-oriented profiles may label plan context **annual leave** (see [Core HR employee profile](../core-hr/employee-profile.md)). |
| **Total Accrual Deduction** | Per-day grid / spins | Conditional | Often required when shown for reasons such as **Holiday** (defaults matter for **Paid** vs **Duration**)—confirm in-app. **Default when unspecified:** **1** per day in the absence window; **0** may show **0 Days** paid while **Duration** still reflects calendar length. |
| **Absence Documents (Optional)** | **Upload Document** | No | PDF, DOC, JPEG, PNG, DOCX, TXT (e.g. max **5MB** per file per on-screen copy). |
| **Primary action** | **Add** | — | May show **Adding...**; **Cancel** dismisses. **Confirm accrual deductions?** may follow **Add**. Primary label is **Add**, not **Save**. |

**Typical flow:** Fill fields per the table (**Holiday** drives balances, accrual grid, and sometimes required manager notes). Calendar-only dates; primary submit is **Add**. **Automation hints (minimal)** below covers safe **field order**, **Holiday** click targets, **`h-simple-calendar`** usage, and accrual confirmation.

Unlike **New Time Off Request**, this flow is **date-range based** at the day level; there is no **All Day** / **From**/**Until** time pair on the modal observed in this environment.

**Role note:** users with permission to self-approve may see a new submission appear under **Approved** immediately (e.g. **Approved By** the current user) rather than **Awaiting approval**—confirm against the test account’s role.

**Automation hints (minimal)**

- **Field order:** **Employee** → **Start Date** / **End Date** (calendar only) → **Absence Reason** → **Manager Notes** when required → **Add**. Changing dates before the employee is set can reset other fields; picking **Holiday** by the first matching `Holiday` **list item** on the page can hit the **employee** list (many names contain “Holiday”)—open **Select Reason** in the **Absence Reason** row and choose **Holiday** there, or scope clicks to that row’s dropdown.
- **Calendar:** The picker is implemented as **`h-simple-calendar`**. **Do not** strip `readonly` and type into **Start Date** / **End Date**—the client may submit **`Invalid date`** to the API. Click each field, then use the **month list** (e.g. **April** + year) and click the **day** (cells use class **`day`**, excluding **`different-month`** for the current month). If **two** `h-simple-calendar` nodes exist, use the **visible** one (e.g. the instance that is actually shown for the active field).
- **Accrual / submit:** After **Add**, a **Confirm accrual deductions?** dialog may appear when the deduction would make **available to date** negative—click **Confirm** to complete the save (unless the test case expects **Cancel**).

### Absence details (View)

Opening **View** loads a modal titled along the lines of **Absence Details** `{Employee Name}` `({status})`—for example **(Awaiting Approval)**.

**Tabs**

- **Details** — main form and any approval controls.
- **History** — audit/history (open when the test case needs prior actions).

**Details tab (typical content)**

- A short **summary** line (e.g. duration, reason, submitter and timestamp).
- **Employee**, **Start Date**, **End Date** (may be editable in some roles).
- **Position(s)** and profile context such as **Hire Date** and **Length Of Service** when shown.
- **Absence Reason** — same reason list as the new-request flow.
- For some reasons (e.g. **Holiday**), an expandable **Current Year's Holiday Plan**, **Annual Leave Plan**, or similar may show balances such as **Taken**, **Available TD**, **Booked**, **Remaining Annual Balance**—exact labels depend on region/configuration.
- **Employee Notes** — may be read-only in the modal (disabled field) when not applicable.
- **Manager Notes** — on pending approvals, the UI may mark this **Required** before approval.
- **Absence Documents** — optional upload area consistent with the new-request modal.
- **Total Accrual Deduction** (or similar) — for approvers, a **per-day** grid or spin controls may appear so deduction can be set across the absence window; use the in-app month navigation and fields for the test case’s dates. When the test case does not specify amounts, prefer **1** per day (same default as [New request](#new-request-new-absence-request)).

**Footer actions**

- Pending requests: **Reject**, **Cancel**, **Approve** (exact availability depends on permissions).
- Confirm **History** content when the scenario requires an audit trail.

---

## Sickness

Employee **sickness** requests are created and managed from **Workforce Management → Requests → Sickness** (see [Attendance README](./README.md#sickness) for menu placement). Use your environment base URL (`HARRI_EMPLOYER_URL`); the list view route is `**/sickness-requests` (page title is typically **Harri | Requests**). Prefer menu navigation or this route rather than guessing alternate paths.

### Sickness requests list (page)

The **Sickness Requests** screen is the hub for browsing and acting on sickness submissions. The page heading is shown as **Sickness Requests** (exact casing matches the UI).

**Toolbar and global controls**

- **Sort by** — order the list; options include **Last Updated**, **Starting Date**, and **Request Date** (same pattern as absence and time off requests).
- **More Filters** — opens filters beyond the status tabs; see below.
- **New request** — opens **New Sickness Request** (employee, dates, sickness reason, optional manager notes and documents); see [New request](#new-request-new-sickness-request) below.

**Status tabs (time + workflow)**

Tabs filter which requests appear in the table. Counts **in parentheses** reflect how many rows match each tab. **Open** vs **Returned to Work** is driven largely by **whether the sickness window is still in the future or already in the past**—not the same labels as **Absence**:

| Tab | Purpose |
| --- | --- |
| **Open** | Sickness requests that are still **in the future** (the sickness period has not yet moved into the past). |
| **Returned to Work** | Requests that **appear here once the sickness period is in the past** (they are no longer “future” opens). **RTW** in modal titles refers to this return-to-work stage. |
| **Closed** | Requests that a **manager closed** (manager-initiated closure). |
| **Deleted** | Deleted requests. |

The address bar may reflect the active tab via query parameters such as `active_tab=open`, `active_tab=returnedToWork`, `active_tab=closed`, and `active_tab=rejected` for the **Deleted** tab—**treat the tab selection as the source of truth** for what you are viewing (the UI says **Deleted** while the query value may be `rejected`).

**More Filters (panel)**

When expanded, typical controls include:

- **Filter By** — **All Categories**, **All Positions**, **All Employees** (multi-select with **Clear Selection** where offered).
- **Filter By** — **All Reasons** — sickness-specific reasons (e.g. **Cold**, **Covid**, **Fever**, **Flu**, **Migraine**, **Sick**; exact list is brand/configuration-dependent).
- **Time period** — **From** and **To** date fields (placeholder style **MMM DD, YYYY**).
- **Reset** — clears the panel filters.

**Table (list columns)**

The same column headers are used across the tabs observed in this environment:

| Column | Typical content |
| --- | --- |
| **Employee** | Name plus secondary lines such as **Added on …**, **By…**, **Closed By…**, **Deleted By…**—use exact strings shown for assertions. |
| **Start Date** | Start of sickness window. |
| **End Date** | End of sickness window. |
| **Sickness Reason** | Configured reason (e.g. **Sick**, **Covid**). |
| **Duration** | Calendar duration (e.g. **N Days** / **1 Day**). |
| **Paid** | Paid sickness days (e.g. **N Days** or **0 Days**). |
| **Status** | Varies by tab (e.g. **Upcoming** on **Open** for future-dated rows, **Returned to Work**, **Closed**, **Deleted**). |
| **Manager Notes** | Short note text when present. |
| **Actions** | **View**; other controls (e.g. row overflow) may appear depending on tab and permissions. On **Deleted**, **View** may be the only action shown. |

**Long lists**

Some tabs may offer **load more** at the bottom when the result set is long.

### Sickness: list actions and controls

Use this as a checklist for automation and test design; exact controls may vary slightly by brand or role.

| Area | What you can do |
| --- | --- |
| **Sort** | Re-order rows by **Last Updated**, **Starting Date**, or **Request Date**. |
| **More Filters** | Narrow by **Category**, **Position**, **Employee**, **Reason**, and **Time period**; use **Reset** to clear panel filters. |
| **New request** | Open **New Sickness Request** to add a submission. |
| **Status tabs** | Switch among **Open** (future), **Returned to Work** (past period), **Closed** (manager-closed), and **Deleted**; confirm URL/tab alignment (`active_tab=rejected` for **Deleted**). |
| **Row** | Use **View** to open the details modal. Use any overflow / secondary actions as the UI presents for that tab. |

### New request (“New Sickness Request”)

**Form fields**

| Field | Control | Required before submit | Notes |
| --- | --- | --- | --- |
| **Employee** | **Select Employee** | Yes | Picker may include **Search...**; after selection, **Position(s)**, **Hire Date**, **Length Of Service** may show as read-only context. |
| **Start Date** | Calendar (**read-only** field — click to open) | Yes | **MMM DD, YYYY**; month/year navigation as UI shows. |
| **End Date** | Calendar (**read-only** field — click to open) | Yes | Must be **on or after** start date. |
| **Sickness Reason** | **Select Reason** | Yes | e.g. **Cold**, **Flu**, **Covid**, **Sick**, **Migraine**, **Fever**; **Clear Selection** when applicable. **Default when unspecified:** **Sick** is common—often triggers **Manager Notes (Required)** and **Paid Days**. |
| **Manager Notes** | Text + counter | Conditional | **Yes** when **Manager Notes (Required)** (e.g. some reasons such as **Sick**); otherwise optional (e.g. **N/200 characters remaining**). |
| **Paid Days** | Per-day grid + **Avg Days Per Week** | Conditional | When the section appears (e.g. **Sick**), treat per-day choices as required for a coherent submit—confirm in-app. Paid **1** vs **0** per day (legend e.g. **Full day** / **Half day** / **Day off**). Use **1** when **Paid** must align with **Duration**; **0** everywhere may yield **0 Days** paid while **Duration** still reflects the span. |
| **Sickness Documents (Optional)** | **Upload Document** | No | PDF, DOC, JPEG, PNG, DOCX, TXT (e.g. max **5MB** per file per on-screen copy). |
| **Primary action** | **Add** | — | May show **Adding...**; **Cancel** dismisses without saving. |

**Typical flow:** Complete fields per the table (calendar-only dates; end **on or after** start). After **Add**, new rows land on **Open** when the sickness window is still **in the future**; **Status** may show **Upcoming** (exact label in-app) and **Open (N)** increases.

This flow is **date-range based** at the day level; it does not mirror **New Time Off Request**’s **All Day** / **From**/**Until** time pair.

### Sickness details (View)

Opening **View** loads a modal titled along the lines of **Sickness Details** `{Employee Name}` `({suffix})`—for example **(RTW)** in the suffix for **Returned to Work** cases.

**Tabs**

- **Details** — main content and editing where permitted.
- **History** — audit/history (open when the test case needs prior actions).

**Details tab (typical content)**

- A **summary** line (e.g. duration, **Added on … by …**).
- **Employee**, **Start Date**, **End Date** (may be editable depending on role).
- **Position(s)** and profile context such as **Hire Date** and **Length Of Service** when shown.
- **Sickness Reason** — same reason list as the new-request flow.
- **Employee Notes** — may be read-only (**disabled**) when not applicable.
- **Manager Notes** — may show as **Manager Notes (Required)** in some states; expandable with a note field and character counter.
- **Sickness Documents** — optional uploads; existing files may appear as links with remove controls; upload limits may be shown (e.g. **N/5 documents uploaded**).
- **Return to Work Documents (Optional)** — separate optional upload area (same file types/size guidance as sickness documents)—used for RTW-related files.
- **Paid Days** — section with guidance such as marking days **paid (1)** vs **unpaid (0)**; may include a **calendar grid** with per-day controls, month navigation, and legend entries such as **Full day**, **Half day**, **Day off** (confirm labels in-app).
- **Avg Days Per Week** — may appear with explanatory copy where the product shows it.

**Footer actions**

- Typical actions include **Close** (may open a **Close Sickness Request** confirmation describing the request window), **Delete**, **Cancel**, and **Save**—exact availability depends on tab, status, and permissions. Prefer **header × Close** or **Cancel** to dismiss without confirming a **Close** workflow when the test only needs to exit the modal.

---

## Related

- [Attendance README](./README.md) — scope, **Requests** menu
- [Navigation — Requests](../navigation/harri-employer-navigation.md#navigate-to-requests-sidebar)

