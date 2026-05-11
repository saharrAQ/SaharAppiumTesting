# CoreHR — Employee profile

**Route:** `/core-hr/profile-details` with query params `user_id` and `brand_id` (same employee can appear under multiple brands; pick the row/brand from [People list](./corehr-view.md)).

**Page title:** **Harri | CoreHR**.

The URL may include a `tab=` query parameter so a specific tab opens directly, for example `tab=personalInfo`, `tab=employmentInfo`, `tab=wages`, `tab=payrollTaxes`, `tab=docs`, `tab=absences`.

---

## Layout (above the tabs)

- **Back** control and **CoreHR** label.
- **Status** badge (e.g. **Active**) and a **settings** control (gear).
- **Avatar** (initials), **display name**, and quick actions: **email** (`mailto:`), **phone** (`tel:`), **message** (opens CommsHub-style route with `id` for the user).
- **Hired on** date, **tenure** line (e.g. years/months), and optional contextual text (e.g. data-availability notes).
- Summary lines: **email**, **phone**, **Paylocity ID** (label; value may be empty), **effective pay type**, **positions**, **Locations** (location name + effective/start-style date per row).

### Profile header settings (gear)

Opens a **dropdown** of actions (order and labels may match [People list bulk Actions](./corehr-view.md) for overlap). Typical items:


| Action | What happens when you use it |
| --- | --- |
| **Manage Termination** | **Dialog:** *Manage termination* — step **1 Termination Details** (termination **date**, **reason** list, optional **notes**); **Save and Next** can open **Getting ready to terminate** (readiness checklist, **Continue**), then **Confirm termination** (must type `Terminate` to enable **Confirm**; timed). Further step **2 Termination Documents** exists on the stepper. **Cancel** / **Close** exits without applying. |
| **Update Home Location** | **Dialog:** *Update home location* — table of locations with **Start Date** / **End Date** / **Actions**; **Transfer to new location** opens transfer form (**Transfer to location**, **Effective date**, **Transfer action** radio: remove from home vs keep as shared, **Payroll Id**). **Cancel** closes. |
| **Update Shared Locations** | **Dialog:** *Update shared locations* — optional **Show old shared locations**; **+ Add new location** opens **Location name**, **Start date**, **End date (optional)**; **Add** / **Cancel**. Main **Cancel** closes. Mainly used when the test needs **the employee on multiple locations**. On **Schedule**, a shift at another location may appear as an **informational timeline overlay** at the current location (see [Schedule views — Other-location (shared) shift overlay](../scheduling/schedule-views.md#other-location-shared-shift-overlay)). |
| **Resend Activation Link** | Triggers send; success toast (e.g. *Activation has been sent*). For a **known password** and Team Live login in **automation**, use the API flow in [light_signup (Team Live password) — API](./light-signup-team-live-password-api.md) instead of relying on this action. |
| **Employment History** | **Dialog:** *Employment History* — *Employment Records History* table (**hire date**, **termination date**). **Done** or **Close** dismisses. |
| **Profile Edits History** | **Navigates** to `tab=profileEditsHistory` — **Back** returns to profile. Filters: **Locations**, **Date** range, **Changed by**, **More Filters** (e.g. **Change Type**, long **Changed Fields** list, **Effective/Scheduled**). Table columns include **Change Date**, **Location**, **Affected Position**, **Change Type**, **Action**, **Changed Field**, **Original Value**, **Updated Value**, **Changed By**. Empty state possible. |


---

## Profile tabs (left-to-right)

Main tabs are a horizontal list:

1. **Personal Info**
2. **Employment Info**
3. **Wages**
4. **Payroll** or **Payroll & Taxes** (label varies by region/build; route remains `tab=payrollTaxes` where used)
5. **Documents** — may be omitted on some brands/builds.
6. Employee **leave / absence** area — deep-link with **`tab=absences`** (shell tab label varies).

### Personal Info (`tab=personalInfo`)

- **General** — **Edit**; fields such as **Title**, **First Name**, **Middle Initial**, **Last Name**, **Gender**; **Date of Birth** (with edit affordances where permitted); age may show next to DOB.
  - **Regional identifiers:** US-style profiles often show **SSN**. **Republic of Ireland–oriented** profiles commonly show **PPS Number** instead (same rough placement as national identifier).
- **Contact** — **Edit**; **Primary Phone** (may show **Verify** and **Not verified**), **Secondary Phone**, **Email** (may show **Pending Verification**, **Resend** verification email).
- **Address** — **Edit**; **Address Line 1**, **Address Line 2**, **City**, **County**, **Country**; postal code label varies (**Zip Code** vs **Eircode** for Ireland-oriented profiles).
- **Bank Account Details** — **Edit**; US-style: **Routing Number**, **Account Number** (often masked with show/hide), **Account Type**, **Bank Name**. Ireland-oriented builds commonly emphasize **IBAN**, **BIC**, **Account Name**, **Bank Name** (confirm labels in-app).
- **Work Visa Details** — **Edit**; message when no visa is required (e.g. *This employee does not require a work visa.*).

### Employment Info (`tab=employmentInfo`)

- **Hiring Information** — **Hiring Date**, **Termination Date**, **Report To** (info icon), **Known As**, **Additional Contact Email** (each may have **Edit** where shown).
- **Operational Information** — **Include in schedule?** (Yes/No with **Edit**), **Lactation Break Periods** (**Edit**).
- **Locations** — Table columns: **Location Name** (location + links such as **Schedule** and another action), **Positions**, **Additional Cost**, **Meal Plan Participant**, **POS ID**; rows are per location assignment with effective dates.
- **Stations** — **Edit**; lists **station** names with numeric **skill** or rating values per station (long list in typical accounts).

### Wages (`tab=wages`)

- Scoped by **location** (location name in the header area).
- **Scheduled Changes** and **History** (actions).
- Blocks for **Effective Pay Type** and **Effective Date**, **Annual Salary** (and breakdown, e.g. monthly) with **Edit**, **Max Weekly Hours** (and rate-style detail) with **Edit**.
- **Positions** — **+ Add Position**; table with **Position Name** and row actions (e.g. remove); positions may be grouped under headings (e.g. department-style group then role rows).

### Payroll & Taxes / Payroll (`tab=payrollTaxes`)

- **General** — **Edit**.
- **Paylocity ID** (field/label).
- **Rate Codes** — empty state possible (e.g. *There are no rates added yet for this employee*).

### Documents (`tab=docs`)

- Organized by **position** (expand/collapse rows, e.g. chevron + position name).
- When expanded, may show onboarding-style copy (e.g. that documents must be **activated** for that position to appear).

### Absences (`tab=absences`)

What appears **inside** this area depends on **location / region** (e.g. US-, UK-, or Ireland-oriented brand). The URL stays on `tab=absences` while you switch sub-tabs (same profile route).

**Terminology:** **Republic of Ireland–oriented** brands use **annual leave** in the UI for the same concepts UK builds often label **holiday** (plans, balances, pay details). Tests should match **on-screen strings** for the brand under test.

#### US-style (two sub-tabs)

- **Leave of absence** | **Time off** only.

**Leave of absence** — Section **Leave of Absence**, **+ New Request**. Table: **Created By**, **Creation date**, **Start date**, **Actual RTW date**, **Status**, actions. Empty state: e.g. *There are no absence requests*.

**Time off** — Table: **Submitted on**, **Reason**, **Starts**, **Ends**, **Duration**, **Decision**, actions. Rows show history; **Decision** text varies (approved, deleted, etc.).

#### UK-style (five sub-tabs)

Observed on a UK-oriented profile: **Holiday** | **Other absences** | **Sickness** | **Leave of absence** | **Time off**.

##### Holiday (Absences sub-tab)

Use **`tab=absences`** (see note above), then sub-tab **Holiday**, for holiday **plan assignment** (effective plan) and holiday **balances**. The URL stays `tab=absences` while switching sub-tabs.

Account **holiday plans** must exist before you can assign one — configure them under **Settings → Workforce management → Holidays and absences** ([Holiday and absence settings (account)](../attendance/holiday-absence-settings.md)).

**Reach this view:** open the employee from [People list](./corehr-view.md) (`/core-hr/people-list` → profile `/core-hr/profile-details` with `user_id` / `brand_id`; you can deep-link `tab=absences`). Shell navigation: [Navigate to Core HR](../navigation/harri-employer-navigation.md).

**Defaults for hire date and plan start (holiday scenarios only; unless the test case says otherwise):** When the test or scenario is **holiday-related** (e.g. assigning a holiday plan, checking holiday balances, holiday requests), use the account **holiday year start** for both **Hire Date** when creating the employee ([API](./create-employee-api.md): `hire_date` / `effective_date`; [UI wizard](./create-employee.md): Employment Info) and **Start Date** in **Edit Holiday Plan** here. Read the holiday year from **Settings → Workforce management → Holidays and absences** → **Holiday** tab (**Holiday year** — **Start date** / **End date**). For tests that do not involve holidays, do **not** assume this default for hire date. If a test case names specific dates, follow those instead.

**General** area (top of the Holiday view):

- **General** section label; actions such as **Next year’s details** and **History** (wording may vary).
- When **no effective plan** is assigned: copy such as **No Effective Holiday Plan** and an **edit** (pencil) control. Use the pencil to open **Edit Holiday Plan**.

**Edit Holiday Plan** (dialog):

- **Title:** **Edit Holiday Plan**.
- **Deleted Records** — Checkbox to include deleted rows when applicable.
- Table header may include **Holiday Plan**, **Effective Date**, **End Date**; existing assignments appear as rows when present.
- For a **new** assignment, a form row typically includes **Holiday Plan** (dropdown, e.g. **Select plan**; search when opened; lists plans from account settings; **Clear selection** may be available), **Start Date** (e.g. placeholder **MMMM DD, YYYY**; calendar control). In holiday scenarios, unless the test case specifies another date, set **Start Date** to the **holiday year start** (same source as **Defaults for hire date and plan start** above). **End Date** (may be disabled until applicable).
- **Cancel** and **Save**; **Add New** may stay disabled until the list has loaded; **Close** dismisses the dialog.
- Successful save shows a success message (e.g. **Saved successfully**) and the profile refreshes.

**After a plan is assigned**, the **General** block typically shows the **holiday plan** name, **effective date**, **edit** (pencil) on the plan row, **plan annual allowance** (e.g. in **Days**), and **full annual entitlement** (may differ from allowance, e.g. pro-rating).

A **Holiday** subsection can show balances: **Accrued**, **Adjustment** (sometimes **+** / **−**), **Taken**, **Available TD** (info icon), **Booked**, **Remaining annual balance** (info icon).

**Holiday pay details** may include **Total days worked**, **Avg hours per day**, **Pay per day** (with info icons where shown).

**Absence requests** table: **Submitted on**, **Starts**, **Ends**, **Duration**, **Paid**, **Decision**, actions; empty state e.g. *There are no absence requests*.

###### Automation hints (Holiday)

Wait for the **Holiday Plan** dropdown to finish loading before **Save** enables. Align **Start Date** with **Hired on** or policy when the scenario specifies a date. Use the latest snapshot **ref** values for the pencil and **Save**; do not assume order in the plans list.

**Other absences**

- Section title **Other Absences**.
- Table: **Type** (e.g. leave category), **Submitted on**, **Starts**, **Ends**, **Duration**, **Paid**, **Decision**, actions.

**Sickness**

- Section title **Sickness**.
- Summary metrics: **Total Sickness** (e.g. days), **No. Absences**, **Bradford Factor** (common UK workforce metric).
- Table: **Submitted on**, **Reason**, **Starts**, **Ends**, **Duration**, **Paid**, **Status** (e.g. *Returned to Work*), actions.

**Leave of absence**

- Same pattern as US-style: **Leave of Absence**, **+ New Request**, table columns **Created By** through **Status**, empty state when none.

**Time off**

- Same table shape as the US-style **Time off** view; may be empty while other sub-tabs have rows.

#### Ireland-style (two sub-tabs)

Observed on a **Republic of Ireland–oriented** profile (`tab=absences`): **Annual leave** | **Sickness**.

##### Annual leave (Ireland sub-tab)

Same **role** as UK **Holiday**: **annual leave plan** assignment, **effective date**, and balance tiles—UI wording uses **annual leave** throughout.

- **General** — **Next year’s details**, **History** (wording may vary).
- **Annual Leave Plan** row — plan name, **Effective Date**, pencil **edit** to assign or change plan (dialog semantics mirror UK **Edit Holiday Plan**: plan picker, **Start Date** / **End Date** style columns—confirm dialog title in-app, e.g. *Edit Annual Leave Plan*).
- **Plan Annual Allowance** (e.g. in **Days**).
- **Annual Leave** balances — **Accrued**, **Adjustment** (**+** / **−**), **Taken**, **Available TD**, **Booked**, **Remaining Annual Balance** (with info icons where shown).
- **Annual Leave Pay Details** — e.g. **Total Days Worked**, **Avg Hours Per Day**, **Pay Per Day** (currency may show **€**).
- Table of historic rows: **Submitted on**, **Starts**, **Ends**, **Duration**, **Paid**, **Decision**; empty state e.g. *There are no absence requests*.

**Defaults for hire date and plan start (Ireland annual-leave scenarios only; unless the test case says otherwise):** Use the brand’s **annual leave year** start from account WFM settings (**Annual leave year** — **Start date** / **End date**) when creating hires tied to leave accrual and when setting plan **Start Date**. Same caveats as UK: do not assume this hire-date default for unrelated scenarios.

Account plans must exist before assignment — configure under account WFM (**Annual leave and absences** area on Ireland-oriented brands; see [Holiday and absence settings (account)](../attendance/holiday-absence-settings.md) for route and shared behaviour).

###### Automation hints (Ireland Annual leave sub-tab)

Same as UK: wait for plan dropdown to populate before **Save**; align dates with policy; use fresh snapshot refs.

**Sickness**

- Sub-tab **Sickness** — confirm summary metrics and table columns in-app for the brand (may align with UK-style sickness tables).

---

## Related

- [People list](./corehr-view.md) — how you reach this profile from the directory.
- [Create employee — API](./create-employee-api.md) (**default** for tests) · [Create employee](./create-employee.md) — feeds these fields at hire time.
- [Holiday and absence settings (account)](../attendance/holiday-absence-settings.md) — create and manage **holiday / annual leave** plans in WFM settings before assigning them on the profile leave area (**Holiday** sub-tab UK; **Annual leave** sub-tab Ireland).

