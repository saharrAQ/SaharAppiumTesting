# Create employee (CoreHR — Harri)

End-to-end flow for adding a new employee from **CoreHR → People list** on Harri (URL from `HARRI_EMPLOYER_URL` in `.env`). Treat labels with `*` as required unless the UI says otherwise.

**Route:** `/core-hr/people-list` → **Add New Employee** opens the wizard (often still on the same URL with a modal).

**Navigation:** See [Harri navigation](../navigation/harri-employer-navigation.md) (CoreHR entry points). Requires an authenticated session. After CoreHR work, **select the shell brand in the brand switcher before** opening Schedule or other modules if the top bar shows **–** — see *CoreHR and shell brand* in that doc for smoother navigation.

**Wizard flow:** This is a **multi-step wizard** requiring progression through all three steps:

1. **Step 1 — Basic Info** → click **Next**
2. **Step 2 — Employment Info** → click **Next**
3. **Step 3 — Payroll** → click **Create**

You **must** click **Next** after completing each step to advance. The wizard will **not** auto-advance. At the final step (Payroll), click **Create** to submit the employee record.

---

## Test data for agents and automation

When **creating** employees for tests or automation, unless a test case or user **explicitly** supplies fixed values:


| Field | Convention |
| --- | --- |
| **Email** | On **Harri**, addresses used for **Add New Employee** must end with `@QATestAgent.com`. The **local part** (before `@`) must still be **unique** per run (e.g. short UUID fragment, timestamp segment, or other unpredictable token) so you do not collide with existing people or seeded fixtures. Do **not** default to a single reused placeholder unless instructed. Other domains may be rejected by backend validation even when the field looks acceptable in the UI—see [If Next does not advance (email)](#if-next-does-not-advance-email). |
| **First name / Last name** | Use **meaningful, readable** names tied to the scenario (role, flow, date, or purpose) so grids, search, and failure output are easy to recognise — avoid opaque values like `a` / `b` or generic `test` / `user` unless the scenario is about validation or duplicates. |
| **Phone vs email** | **Prefer the email field first** for contact. Do **not** fill **Mobile phone** unless the UI marks it required (`*` next to the label) or the test case / user **explicitly** asks for a phone. If only one of phone or email is needed, use **email** and leave phone empty when the phone label has no `*`. |


**Scheduling and labour:** For any flow that continues in **Schedule** (shifts, hours, cost, pay rate checks), **always create a new employee in this run** in CoreHR. **Do not** skip creation and reuse someone already on the grid unless the test or user **explicitly** names that person. **Do not assume** rates, row order, or grid contents without creating and verifying your own record. See `.cursor/agents/Testing-Agent.md` and [scheduling README](../scheduling/README.md) (*Mandatory prerequisites*).

### If Next does not advance (email)

After **Step 1 — Basic Info**, clicking **Next** should move to **Employment Info**. If required fields look complete but the wizard **stays on step 1** (or there is no clear inline error), the product may have already called the **verify-by-email** API in the background.

**What to check:** Inspect the network response for the request whose path includes `verify_by_email` (query parameter `email=...`). A typical failure for an unsupported or invalid address is HTTP **400** with a JSON body that includes an `email` field error, e.g. `Invalid email`. If the response is email-related, fix the address (see **Email** in the table above—`@QATestAgent.com` and a **unique** local part) and try **Next** again.

---

## 1. Open the wizard

1. Go to **CoreHR** (sidebar **CoreHR** link or top bar icon to `/core-hr/people-list`).
2. Click **Add New Employee** (header action with a **+**).

---

## 2. Hiring location (gate before the steps)

A small dialog appears **before** step 1:


| Field | Notes |
| --- | --- |
| **Hiring Location** | **Required.** Combobox **select hiring location** — pick the brand/site (e.g. **ABS+DF**). Search/list behaves like the brand location picker. |


- **Next** stays disabled until a location is selected.
- After selection, the flow may load briefly, then advance to **step 1 — Basic Info**.

---

## 3. Step 1 — Basic Info

Typical sections: **General**, **Contact**, **Address**, **More Information**.

### General


| Field | Typical requirement |
| --- | --- |
| **Title** | Optional (e.g. Mr, Ms, Dr — no “blank” option in some builds; may retain a default). |
| **First Name** | **Required** (`*`). |
| **Middle Initial** | Optional. |
| **Last Name** | **Required** (`*`). |
| **Date of Birth** | **Required** (`*`). Date textbox (placeholder often like `MMMM DD, YYYY`). |
| **NI Number** | Optional (UK). May validate format if filled. |


### Contact


| Field | Typical requirement |
| --- | --- |
| **Mobile phone** / **Email** | **Contact** is a group **required** as a whole: copy often says **only one** of phone or email is required. |


**Agents and automation:** **Fill email first** (unique address per [Test data](#test-data-for-agents-and-automation)). **Do not** enter a mobile number unless **(a)** the **Mobile phone** label shows a required marker (`*`), or **(b)** the test case or user **explicitly** asks for a phone. If phone is optional, leaving it empty and supplying email alone is valid and avoids country/format validation noise (don't try to empty it if it has country code by default; empty it only if it blocks moving forward to the next step). Required vs optional is shown on the **label** (look for `*`).

Phone usually includes a **country** control and a local number field.

### Address


| Field | Typical requirement |
| --- | --- |
| **Address Line 1** | **Required** (`*`). |
| **Address Line 2** | Optional. |
| **City** | **Required** (`*`). |
| **Country** | **Required** (`*`). Combobox. |
| **State/County** | **Required** (`*`) in many UK flows — field may stay **disabled** until **Country** is chosen; then enter a county/region (e.g. **West Midlands** for England). |
| **Post Code** | **Required** (`*`). |


### More


| Field | Typical requirement |
| --- | --- |
| **Gender** | Optional. Options may include **Male**, **Female**, **Prefer Not to Disclose** (or similar). |


**Actions:** **Save draft**, **Cancel**, **Next** (to Employment Info).

**Important:** After filling all required fields on this step, you **must** click **Next** to proceed to Step 2. The wizard will not advance automatically.

---

## 4. Step 2 — Employment Info

Sections often include **Hiring Details**, **Payment**, and **Hiring Positions** (after pay type/hours are set). When the hire is a **minor** (see [Minor details (minors only)](#minor-details-minors-only)), **Minor Details** appears **after** hiring position fields—**last** on this step before **Next**.

### Hiring details


| Field | Typical requirement |
| --- | --- |
| **Hire Date** | **Required** (`*`). |
| **Reports to** | Optional. Combobox for manager. |
| **Include in schedule?** | **Required** (`*`). E.g. **Yes** / **No**. |
| **Known As** | Optional. |

**Holiday-related tests only:** Unless the test case specifies **Hire Date** explicitly, default it to the account **holiday year start** when the scenario involves **holidays** (e.g. assigning a holiday plan, Holiday balance checks). Read **Holiday year** on **Settings → Workforce management → Holidays and absences** → **Holiday**. The same default applies to holiday plan **Start Date** on the profile — see [Employee profile — Holiday](./employee-profile.md#holiday-absences-sub-tab) (*Defaults for hire date and plan start*). For non-holiday tests, pick **Hire Date** per the scenario without assuming holiday-year alignment.

### Payment


| Field | Typical requirement |
| --- | --- |
| **Payment Effective Date** | **Required** (`*`). |
| **Pay Type** | **Required** (`*`). E.g. **Hourly**, **Salary** (brand-specific list). |
| **Contracted Hours** | **Required** (`*`). Numeric (e.g. weekly hours). |


### Hiring positions (often after the above)

When **Hourly** (or equivalent) is selected, extra fields commonly appear:


| Field | Typical requirement |
| --- | --- |
| **Position** | **Required** (`*`). Large searchable list (e.g. **Bartender Front of House**). |
| **Hourly Rate** | **Required** (`*`). Currency + amount (e.g. **£**). |
| **Is Tipped** | **Required** (`*`). E.g. **Yes** / **No**. |


### Verify position after selection

**IMPORTANT:** After you choose **Position** from the searchable list, **confirm what the field actually shows** before you click **Next**. Lists can be long and names similar (e.g. several Bartender or Front of House rows or AM Bartender instead on Bartender), so it is easy to pick the wrong row. The value displayed on this step is what the employee record will carry into **People list**, profile, and later flows such as **Schedule** (search, filters, which row they belong on).

If the visible position does **not** match the scenario (wrong variant, department, or title), change it **on this step**—do not rely on memory of what you clicked. When you later use this user in tests, treat the **CoreHR profile / People list** role line as the source of truth for which position was saved.

### Minor details (minors only)

If **Date of Birth** on **Step 1 — Basic Info** qualifies the hire as a **minor** (age threshold varies by **brand** and **locale**; commonly under 18), **Step 2 — Employment Info** shows an extra **Minor Details** section **below** hiring position fields—**last** on this step before **Next**. **It does not appear** when the date of birth indicates an adult.

Typical fields when the section is shown (exact labels and options vary by brand):

| Field | Notes |
| --- | --- |
| **Minor Type** | Often required. E.g. a type such as **Traditional** may expose **Start Date** / **End Date** (use the **calendar picker** for dates). |
| **School Calendar** | Often required. Combobox — choose from calendars configured for the account (search/list). |
| **Emancipated?** | Often **Yes** / **No**. |

Fill **Minor Details** when present **before** clicking **Next** to Step 3; required fields in this block block progression like any other step.

**Actions:** **Save draft**, **Back**, **Cancel**, **Next** (to Payroll).

**Important:** After filling all required fields on this step, you **must** click **Next** to proceed to Step 3. The wizard will not advance automatically.

---

## 5. Step 3 — Payroll

Bank and payroll identifiers are often **optional** for a minimal create.


| Field | Notes |
| --- | --- |
| **Payroll Id** | Optional text unless policy requires it. |
| **Account Name** | Optional (bank). |
| **Account Number** | Optional. |
| **Sort Code** | Optional. |
| **Bank Name** | Optional. |
| **Bank Branch** | Optional. |


**Actions:** **Save draft**, **Back**, **Cancel**, **Create** (final).

**Important:** This is the **final step**. After reviewing or filling optional fields, you **must** click **Create** to submit the employee record. This is the only way to complete the wizard and create the employee.

---

## 6. Submit and outcome

- Click **Create** to finish without filling optional payroll/bank fields (if the UI allows).
- Success: a toast/notification such as **“User Added Successfully”** and return to the **People list** grid.
- If a test needs **Team Live login** for this employee with a **known password**, call the **API** in [light_signup (Team Live password) — API](./light-signup-team-live-password-api.md). Use **`data.harri_id`** from the **`POST …/teamlive/brands/…/users`** response (capture it when the wizard submits — see [create employee — API](./create-employee-api.md) success shape). **Do not** use **`data.id`** or the CoreHR profile URL **`user_id`** as `light_signup`’s `user_id`.
- The new person **should** appear in **People list** search and related UIs (e.g. Schedule) once the record is **indexed**. **Do not** treat an immediate empty search as a failed create if the success toast already appeared — see [Indexing and search availability](#indexing-and-search-availability) below.

### Indexing and search availability

After creation, the backend may need **a short time** before the new employee is **searchable** in CoreHR (**People list** search) and visible in other apps that rely on the same index (e.g. **Schedule**).

| Situation | What to do |
| --- | --- |
| **Search returns no rows** right after **User Added Successfully** | Wait **10–60+ seconds** (varies by environment), then **retry** the search, **refresh** the list, or navigate away and back to **People list**. |
| **Automation / tests** | Treat **create success** (toast or API) as the hire completing; if the scenario requires **finding** the person in search or on the schedule grid, use a **bounded wait + retry** (poll search or reload) rather than a single snapshot immediately after **Create**. |
| **Still not found after several minutes** | Then investigate (wrong brand/location filter, permissions, typo in email, or a real integration issue) — not normal indexing lag. |

---

## 7. Automation notes (Playwright MCP)

- **Multi-step wizard:** You **must** progress through all three steps by clicking **Next** after Step 1 and Step 2, then **Create** on Step 3. The wizard does **not** auto-advance. Do **not** use **Save draft** as a shortcut to create the employee — it only saves incomplete records to the **Draft Profiles** tab.
- **Emails and names** for created employees: follow [Test data for agents and automation](#test-data-for-agents-and-automation) unless the test case fixes values.
- Use `browser_snapshot` after each navigation and after clicking **Next**; element **ref** values in snapshots change between builds and between steps.
- **Comboboxes:** open listbox, pick **option** by visible name; **Clear** may not exist on all dropdowns.
- **Position (Employment Info):** after selecting **Position**, use `browser_snapshot` and confirm the field (or summary) shows the **exact** intended role before **Next** — see [Verify position after selection](#verify-position-after-selection).
- **Minors:** If the scenario uses a **minor** date of birth on **Step 1**, expect **Minor Details** on **Step 2** — see [Minor details (minors only)](#minor-details-minors-only). Complete required fields there before **Next**.
- **Date fields — CRITICAL:** **Always use the calendar picker** to select dates. **Do not** type dates directly into date textboxes (e.g. **Hire Date**, **Payment Effective Date**, **Date of Birth**). Typing can cause format errors or duplicate values. **Correct approach:** click the calendar icon next to the date field, then click the desired day in the calendar popup. This ensures proper formatting and avoids validation errors.
- **Checking for errors:** After filling fields and before clicking **Next** or **Create** or after clicking on them if you remained in the same step, check the snapshot for `alert` elements that indicate validation errors (e.g. `alert [ref=...]: Invalid format for payment effective date`, `alert [ref=...]: Payment Effective Date is required`). If errors are present:
  - **Date errors:** Clear the field and use the calendar picker (see above).
  - **Format errors:** Check the field value in the snapshot for duplicated text or incorrect format.
  - **Required field errors:** Ensure the field is filled with a valid value.
  - Fix all errors before attempting to proceed to the next step.
- **Optional fields:** omitting **Title**, **NI**, **middle initial**, **address line 2**, **Reports to**, **Known As**, and **Payroll** bank fields can be valid if required fields and contact rules are satisfied.
- **Phone:** prefer **email** for contact; **skip phone** unless the label has `*` or the scenario explicitly needs a number — see [Contact](#contact) above. If the phone field has a default country code (e.g. `+970`), **clear it completely** if not filling a phone number to avoid validation issues.
- If validation errors appear (e.g. phone format, NI format), fix or clear optional fields per user preference; if phone was optional, clear it and rely on email.
- **Wait after Next:** After clicking **Next**, use `browser_wait_for` (2-3 seconds) then `browser_snapshot` to confirm the wizard advanced to the next step before filling fields. If the wizard did not advance, check for validation errors in the snapshot.
- **After Create — indexing:** New employees may not appear in **People list** search or **Schedule** immediately. Follow [Indexing and search availability](#indexing-and-search-availability): wait, retry search, or refresh before failing a step that depends on finding the new person by name or email.
- **Email domain:** Use `something-unique@QATestAgent.com` per [Test data](#test-data-for-agents-and-automation). If **Next** from Basic Info fails to advance, confirm it is not an email validation issue by reading the `verify_by_email` response (see [If Next does not advance (email)](#if-next-does-not-advance-email)); do not assume a generic validation failure without checking when the symptom matches a blocked advance from step 1.

### Automation hints

- **Stuck on Basic Info after Next:** Prefer `page.waitForResponse` (or equivalent) on responses whose URL contains `verify_by_email`, triggered by clicking **Next**, and read `response.status()` and `response.text()`. A **400** JSON body with a `field` / `email` error confirms the server rejected the address; align the email with `@QATestAgent.com` and a unique local part.

---

## Related

- [Navigation (CoreHR entry)](../navigation/harri-employer-navigation.md)
- Cursor skill: `harri-navigation` (employer knowledge: [harri-employer-navigation](../navigation/harri-employer-navigation.md))

