# Holiday and absence settings (account / WFM)

Account-level configuration for **annual leave / holiday plans**, **blocked days**, **public and company holidays**, sickness-related settings, and related controls. This is **Settings → Workforce management** → the absence-settings entry for your region (label varies — see [Regional labels](#regional-labels-uk-vs-republic-of-ireland)), **not** the employee **Requests** flows (see [Attendance README](./README.md)).

To assign a plan to someone from **CoreHR**, use the employee profile leave area (**`tab=absences`**) — UK **Holiday** sub-tab or Ireland **Annual leave** sub-tab ([Employee profile](../core-hr/employee-profile.md#holiday-absences-sub-tab)).

This page is **not** the same as **Workforce Management → Requests → Time off** — **time off** requests are a separate track from **absence** requests; see [Terminology](./requests-management.md#terminology-time-off-vs-absence) in [Requests management](./requests-management.md).

**Route:** `/schedule-settings?activeTab=ABSENCE` (query `activeTab=ABSENCE`).

---

## Route and brand context

- Navigating to **`/schedule-settings?activeTab=ABSENCE`** typically requires an **active launched brand** (e.g. **Launch** a location from **My locations** first). Without that context, the app may redirect away from schedule settings (e.g. to the access portal).
- Select the correct **brand** in the brand switcher when automating; header should show the intended brand name, not **–**.

---

## Regional labels (UK vs Republic of Ireland)

Same underlying settings surface; **wording and tabs** differ by region/build:

| Area | UK-oriented (typical) | Ireland-oriented (observed) |
| --- | --- | --- |
| Settings → WFM link | **Holidays and absences** | **Annual leave and absences** |
| Main heading | **Holiday and Absence Settings** | **Annual Leave and Absence Settings** |
| Middle tab | **Holiday** | **Annual Leave** |
| Leave year block | **Holiday year** | **Annual leave year** |
| Plans table | **Holiday plans** | **Annual leave plans** |
| Create plan modal | **Create holiday plan** | **Create Annual Leave Plan** |
| Extra middle-tab sections | — | **Annual leave plan defaults**, **Annual leave requests**, **Request limits** (see [Annual Leave tab (Ireland)](#annual-leave-tab-ireland-oriented-brands)) |

**Tabs:** **General** and **Sickness** appear in both contexts. UK builds may also show **Other Absences**; Ireland-oriented builds observed had **General** · **Annual Leave** · **Sickness** only (confirm in-app).

---

## How to open the page

Use the shell **left navigation** (prefer menu over typing URLs unless a test explicitly asks for URL navigation):

1. Ensure you are in the correct **launched brand** context when required (see above).
2. Expand **Settings** (gear).
3. Under **Workforce management**, choose the absence-settings link (**Holidays and absences** or **Annual leave and absences** — match the menu label for your brand).

Full step-by-step and verification are in [Harri — navigation](../navigation/harri-employer-navigation.md) (*Navigate to Holiday and absences settings (account / WFM)*).

Select the correct **brand** in the brand switcher first if the shell shows **–** or the wrong brand.

---

## Page shell

- **Banner:** **Workforce management**; area dropdown shows the active subsection (**Holidays and absences** / **Annual leave and absences**, etc.).
- **Main heading:** regional — see [Regional labels](#regional-labels-uk-vs-republic-of-ireland).
- **Tabs:** **General** · (**Holiday** or **Annual Leave**) · **Sickness** · optionally **Other Absences** (UK).

---

## General tab

- **Blocked days** — Intro: specify days when employees **cannot** submit requests. Rows may be grouped by calendar year (e.g. expandable **YYYY Calendar year**). Table columns commonly include a **title** column, **From**, **To**, **Actions** (e.g. **Edit**, delete); UK copy may label the title column **Holiday title**. **Add blocked day**.

- **Overlapping requests and timecards** — Section heading **Overlapping requests and timecards** with toggle **Prevent overlapping requests and timecards** (helper text about restricting request + timecard on the same day). **Discard** and **Save** .

---

## Holiday tab (UK-oriented brands)

### Holiday year

- **Start date** and **End date** — Often read-only (e.g. **Jan 01** – **Dec 31**) for the configured holiday year.
- Configured per account/brand.
- When assigning plans to users, keep assignments within the current holiday year.
- Default the plan **Start Date** to the current holiday year start when assigning unless the test case says otherwise.

### Holiday plans

- Table: **Plan title**, **Type** (**FIXED** / **FLEXIBLE**), **FYE** (info control), **Status** (e.g. **ACTIVE**), **Actions** (**Edit**; delete may be disabled).
- **Add plan** opens **Create holiday plan** ([UK modal](#create-holiday-plan-modal-uk-oriented-brands)).

### Public holidays

- Intro: national holidays; notes how plans that **exclude** public holidays interact with pay.
- Rows may be grouped by calendar year.
- Table: **Holiday title**, **From**, **To**, **Actions**.
- **Add public holiday**.

### Company holidays

- Intro: paid days for all employees (e.g. well-being days); pay vs plan balance.
- Same table pattern; **Add company holiday**.

---

## Annual Leave tab (Ireland-oriented brands)

### Annual leave year

- **Start date** and **End date** — Read-only fields for the configured leave year (example observed: **Aug 28** – **Aug 27** — not necessarily calendar Jan–Dec).
- Use this window when aligning hire dates and plan **Start Date** for Ireland annual-leave scenarios (see [Employee profile — Ireland](../core-hr/employee-profile.md#annual-leave-ireland-sub-tab)).

### Annual leave plans

- Same structural columns as UK **Holiday plans**: **Plan title**, **Type**, **FYE**, **Status**, **Actions**.
- **Add plan** opens **Create Annual Leave Plan** ([Ireland modal](#create-annual-leave-plan-modal-ireland-oriented-brands)).

### Annual leave plan defaults

- Intro: choose plans to **automatically assign** when employees are hired.
- Empty state + **Add default**.

### Annual leave requests

- Toggle: **Managers must give a reason for rejecting an annual leave request**.
- Toggle: **Managers must add a note for each annual leave request**.
- **Discard** / **Save**.

### Request limits

- Intro: max positions with submitted/approved annual leave at once; groups of positions share one allowance.
- Empty state + **Add limit**.

### Public holidays

- Copy reflects **statutory** public holiday pay rules (e.g. minimum hours over past weeks).
- **Add public holiday**.

### Company holidays

- Paid days **not** deducted from annual leave plans; **Add company holiday**.

---

## Create holiday plan modal (UK-oriented brands)

- **Title:** **Create holiday plan**; close (**×**); **Cancel** and **Add**.
- **Plan title** — Text (placeholder e.g. **Add title**).
- **Measured** — Selector (e.g. **Days/Shifts**).
- **Accrual type** — **Fixed** or **Flexible** (info links).
- **Full-year entitlement depends on the length of service** — **Yes** / **No**.
- **Allowed** — Numeric entitlement (days/shifts), info control.
- **Allow carry over** — Toggle; numeric carry when enabled.
- **Includes public holidays** — Toggle + copy about entitlement and working public holidays.
- **Allow employees to submit holiday requests** — Toggle.
- **Block submitting new absence requests for published shifts within schedule** — Toggle + helper.
- **Flexible only:** **Hide remaining annual balance** — Toggle.

Saving with **Add** typically shows a success toast (e.g. **Your settings were updated successfully.**) and the plan appears in **Holiday plans**.

---

## Create Annual Leave Plan modal (Ireland-oriented brands)

- **Title:** **Create Annual Leave Plan**; **Cancel** and **Add**.
- **Plan title** — Text (**Add title**).
- **Measured** — Often shown as **Days/Shifts** but **disabled** / read-only on observed builds.
- **Accrual type** — **Fixed** or **Flexible** (each with info link).

**Accrual method** (below accrual type):

| Option | Summary |
| --- | --- |
| **Annually - pro rated** | Accrue annual leave through the year; **accruals applied weekly**. |
| **Monthly - minimum hours** | Accrue **1/3** of normal working week when above minimum hours; otherwise proportional; **monthly** accruals. Often **enabled when Flexible** is selected (confirm in-app for **Fixed**). |
| **Hours - accrual percentage** | Accrue a **percentage** of hours worked; **weekly** accruals. |

- **Full-year entitlement depends on the length of service** — **Yes** / **No**.
- **Allowed** — Spinbutton + **days/shifts** (info).
- **Allow carry over** — Toggle + carry spinbutton when enabled.

**Public holiday benefit eligibility** (replaces UK **Includes public holidays** on this build):

- Toggle **Public holiday benefit eligibility** — copy explains eligibility can depend on working enough hours **over past weeks**.
- When relevant: **Minimum hours** (e.g. **40** hrs, **−** / **+**) and **Past weeks** (e.g. **5** wks, **−** / **+**).

**Submission / schedule blocking:**

- **Allow employees to submit requests** — Toggle (UK: “holiday requests”).
- **Flexible only:** **Hide remaining annual balance** — Toggle.
- **Block submitting new requests for published shifts within schedule** — Toggle + helper (UK wording referenced **absence** requests).

Save with **Add**; confirm toast and table refresh in-app.

---

## Sickness tab

Sickness-related account settings (detail varies by build and region). Open the tab and confirm labels for your brand.

---

## Related

- [Employee profile](../core-hr/employee-profile.md#holiday-absences-sub-tab) — UK **Holiday** sub-tab: assign plan, **Edit Holiday Plan**, balances.
- [Employee profile — Annual leave (Ireland)](../core-hr/employee-profile.md#annual-leave-ireland-sub-tab) — Ireland **Annual leave** sub-tab (same ideas, regional wording).
- [Harri — navigation](../navigation/harri-employer-navigation.md) — brand switcher, Settings → WFM absence settings.
- [Scheduling README](../scheduling/README.md) — schedule grid, shifts, WFM docs.
