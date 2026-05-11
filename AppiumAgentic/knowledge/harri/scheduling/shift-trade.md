# Harri — shift trade (employer + Team Live)

Harri groups several **shift-change** mechanisms under **Shift trade** / **Shift Trade Requests**. They share the same **employer** approval surface (**Workforce Management → Requests → Shift trade**, route `/shift-trading`) and the same **Team Live** area (**Requests → Shift Trade Requests**, route `/shift-trading`), but differ by **intent** (pool pickup vs swap vs drop, etc.) and by **Request type** labels in filters.

**Automation:** Playwright MCP (`user-Playwright`); read tool schemas before calling. **Employer** URL/credentials: `HARRI_EMPLOYER_URL` / `HARRI_EMPLOYER_`* (or project `.env` equivalents). **Team Live:** `HARRI_EMPLOYEE_URL` plus **two** employee accounts when needed (offering vs pickup, etc.) — create each employee, set passwords via [light_signup](../core-hr/light-signup-team-live-password-api.md), and use their emails/passwords from the test case (not `.env`).

**Navigation (employer):** [Harri employer navigation](../navigation/harri-employer-navigation.md). **Team Live:** [Harri employee navigation](../navigation/harri-employee-navigation.md). Prefer **sidebar** over pasting deep links unless the test case asks for URL navigation.

## Published shifts for Team Live

**Every** shift trade path on Team Live (swap, drop, offer, pool pickup, partial trade, etc.) requires the underlying shifts to be **published** on the employer **Schedule**. Unpublished or draft blocks can still appear on the manager grid while **My Schedule** shows no assignment and **New Request** may list **no shifts** (e.g. *“There are no shifts to Swap on the selected location”* or equivalent—wording varies by build).

After **Save** / **Save & Publish** on each shift, finish whatever **schedule- or week-level publish** the location uses so employees see the work; then confirm on **My Schedule** for that date before automating **Shift Trade Requests**. Details of publish controls: [shift-management](./shift-management.md).

---

## Request types (product terminology)

Use the latest `browser_snapshot` for exact spellings; labels can vary slightly by build.

### Employer — Shift Trading Requests

On **Shift Trading Requests**, managers filter and act on rows. Typical controls include:


| Area | Purpose |
| --- | --- |
| **Show** | Limit rows to selected **employees** (long list). |
| **Request Type** | Restricts the kind of trade—observed values include **Available Shifts Pool**, **Shift Swapping**, **Employee Offered**, **Partial Shift Trades**, and **Shift Drops**. |
| **Sort by** | e.g. **Request Time**, **Weekly Scheduled Hours**, **Pay Rate**, **Shift Cost**, **Matching Stations First**. |
| **Tabs** | Often **Employee to employee**, **Awaiting approval**, **Approved**, **Rejected**. |


Rows name the mechanism (e.g. **Offered By** … **Available Shifts Pool** vs **Employee Offered** vs swap/drop copy as shown).

### Team Live — Shift Trade

Sidebar: **Requests → Shift Trade Requests**. Main tabs often include:


| Tab | Typical use |
| --- | --- |
| **Awaiting** | Requests this employee must act on (naming varies, e.g. count in the tab label). |
| **Offers** | Shifts **offered by** other employees for pickup. |
| **Shifts pool** | **Open / unassigned** shifts published to the pool for this location (not the same list as **Offers**—an employee-offered shift may **not** appear here). |
| **History** | Past requests. |


**New Request** opens a flow where **Type** (or equivalent) selects the mechanism—**Offer**, **Swap**, **Drop**, pool-related actions, etc. Resolve options from the live snapshot when automating.

---

## 1. Available shifts pool (“Shifts pool”)

**Meaning:** Shifts published as **open** work—typically **unassigned** on **Schedule** (see [schedule-views](./schedule-views.md) — **Unassigned Shifts** under **Position then person**), then **saved and published** so they appear to employees as **Available shift pool** / **Available Shifts Pool**.

**Team Live**

1. Open **Shifts pool** (not **Offers**).
2. Find the shift (date, time, position, location).
3. **Request pickup** (or equivalent primary action).
4. Expect a **success** state; the request usually waits for **manager approval** (may surface under **Awaiting** on the employee side).

**Employer**

1. **Shift trade** → **Awaiting approval**.
2. Row often shows **Offered By** / **Available Shifts Pool** (wording may vary).
3. Expand **Requested by**, **Approve**, confirm the dialog (e.g. pickup for the named employee).

**Schedule check:** After approval, assert the shift on the **destination** employee’s row for the **same calendar date** as the pool shift—see [Verify on Schedule](#6-verify-on-schedule).

---

## 2. Shift swapping (“Shift Swapping”)

**Meaning:** Two employees **exchange** shifts (each gives up one shift and takes the other’s), subject to rules and manager approval. Employer **Request Type** filter: **Shift Swapping**.

**Prerequisites:** Both employees need **published** shifts under the same position (unless the test case requires otherwise)—see [Published shifts for Team Live](#published-shifts-for-team-live). For **automation / Team Live**, build those shifts on a **future** schedule day so shift start is still in the future when **New Request** runs (otherwise a message such as *“Shift trades cannot be requested after the shift start time”* can block the wizard—use the schedule date controls in [schedule-views](./schedule-views.md)).

**Typical pattern (conceptual)**

- **Team Live:** **New Request** → choose a **Swap** / **Shift swap** style type → complete the wizard (select **my** shift and **counterpart** shift or employee—**use the live UI**).
- **Employer:** Same **Shift trade** → **Awaiting approval**; filter **Shift Swapping** when triaging. Approve or reject like other trade rows (expand details, **Approve** / **Reject** per row).

**Automation:** Do **not** assume static selectors for the swap wizard—capture **Type** and step labels from `browser_snapshot` after **New Request**.

---

## 3. Shift drops (“Shift Drops”)

**Meaning:** An employee **gives up** a shift (drops it) so it can be reassigned, refilled from the pool, or handled per policy. Employer **Request Type** filter: **Shift Drops**.

**Typical pattern (conceptual)**

- **Team Live:** **New Request** → **Drop** → select the shift to drop → submit.
- **Employer:** **Shift trade** → **Awaiting approval** (filter **Shift Drops** if needed) → the row can expose **Approve and Offer to All**, **Approve and Offer to Specific Employees**, **Approve and Assign to Employee**, **Approve and Delete Shift**, and **Reject Shift Drop**; to approve a drop by removing the shift from the schedule, use **Approve and Delete Shift** → **Confirm** on the **Approve and Delete Shift** dialog (labels may vary by build).

**Automation:** Resolve **Type** and confirmation copy from the snapshot; do not guess drop reasons or policy text.

---

## 4. Employee-offered shift (“Employee Offered”)

**Meaning:** An employee **offers** a shift they are already assigned; another employee **requests pickup**; a manager **approves** the assignment change (**classic offer → pickup**). Employer **Request Type** filter: **Employee Offered**.

**Typical pattern (conceptual)**

- **Schedule (employer):** Correct **brand**; **published** shift on the **offering** employee’s row ([build-schedule](./build-schedule.md), [shift-management](./shift-management.md), [schedule-views](./schedule-views.md)). The Team Live user who **Offers** must be that shift’s **assignee**. Use two **Team Live** sessions—the **offering** employee and the **pickup** employee—in separate browser tabs per `.cursor/agents/Testing-Agent.md` (each with its own email/password from the test run or `light_signup`).
- **Team Live (offer):** **Shift Trade Requests** → **New Request** → **Type** → **Offer** → select the shift → optional **Reason** → **Submit**.
- **Team Live (pickup):** Second user → **Offers** → **Request pickup** on the row (offered shifts may **not** appear under **Shifts pool**); **Awaiting** may show pending manager approval.
- **Employer (approve):** **Shift trade** → **Awaiting approval**; optionally filter **Employee Offered** → expand **Requested by** → **Approve** → confirm **Approve Request** → **Success**.

**Automation:** The left nav can **cover** the table—collapse the menu, use **Escape**, or `force: true` clicks if the row is obscured.

**Schedule check:** See [Verify on Schedule](#6-verify-on-schedule)—shift should land on the **pickup** employee’s row on the **same date**.

---

## 5. Partial shift trades (“Partial Shift Trades”)

**Meaning:** Trades involving **part** of a shift (split segment), not the whole block. Employer **Request Type** filter: **Partial Shift Trades**. Approval still happens under **Shift trade** → **Awaiting approval**. Automate using the same pattern as other types: **snapshot-first** for wizard and row labels.

---

## 6. Verify on Schedule

1. Open **Schedule** for the **same brand**.
2. Navigate to the **shift date** (must match the traded shift—do not move to another day for convenience).
3. Confirm the **time range** (e.g. **4:30pm–5:30pm**) appears on the **destination** employee’s row (the one who **requested pickup** / was **approved** for pool or offer flows), or per the **swap** / **drop** outcome the scenario defines.

---

## Quick reference


| Mechanism | Team Live (typical) | Employer filter / row | Manager action |
| --- | --- | --- | --- |
| Pool | **Shifts pool** → **Request pickup** | **Available Shifts Pool** | **Awaiting approval** → **Approve** |
| Employee offer | **Offers** → **Request pickup** | **Employee Offered** | **Awaiting approval** → **Approve** |
| Swap | **New Request** → swap type | **Shift Swapping** | **Awaiting approval** → **Approve** / **Reject** |
| Drop | **New Request** → drop type | **Shift Drops** | **Awaiting approval** → **Approve** / **Reject** |
| Partial trade | Wizard per product | **Partial Shift Trades** | **Awaiting approval** → **Approve** / **Reject** |

| Stage | Where | Key UI |
| --- | --- | --- |
| Publish shift (offer / pool source) | Employer Schedule | Published shift on assignee or **Unassigned Shifts** row |
| Offer | Team Live | **New Request** → **Offer** → shift → **Submit** |
| Pool pickup | Team Live | **Shifts pool** → **Request pickup** |
| Pickup (offer) | Team Live | **Offers** → **Request pickup** |
| Approve | Employer | **WFM → Shift trade** → **Awaiting approval** → **Approve** → confirm |
| Assert | Employer Schedule | Same **date**; outcome on the correct **employee** row |


---

## Related

- [shift-management](./shift-management.md) — create/publish shifts
- [build-schedule](./build-schedule.md) — grid / positions / add employee
- [schedule-views](./schedule-views.md) — date navigator, **Unassigned Shifts**, daily view
- Employer nav — **Shift trade** under **Requests**: [harri-employer-navigation](../navigation/harri-employer-navigation.md) (*Navigate to Requests*)
- Team Live **Requests** / shift trade: [harri-employee-navigation](../navigation/harri-employee-navigation.md)

