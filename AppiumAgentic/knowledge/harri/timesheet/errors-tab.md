# Harri — Timesheet: Errors tab

The **Errors** strip tab (e.g. **Errors (N)**) lists **scheduled vs actual** mismatches and related issues for the **selected date** (or week, if the product supports Errors in week mode). Use it when a test asks you to clear errors, **Submit** timecards from the error queue, or run **bulk** actions.

For shell navigation and opening Timesheet, see [Harri navigation](../navigation/harri-employer-navigation.md) and [Timesheet](./Timesheet.md).

---

## How to open

1. Open **Timesheet** (e.g. **Workforce Management** → **Timesheet**).
2. Set the **date** or **week** the scenario requires (do not change the period silently).
3. Select the **Errors** tab in the inner strip. The badge **(N)** is the count of error rows in scope (exact rules depend on configuration).

---

## Employment-type sub-tabs

Inside **Errors**, horizontal sub-tabs split the grid by **employment type** (labels vary by brand):


| Typical tab | Who it applies to |
| --- | --- |
| **Hourly** | Hourly team members |
| **Salaried** | Salaried team members |
| **Weighted Shift** | Weighted-shift arrangements (if enabled) |


Switch to the tab that matches the **employee** under test. An error may appear on only one tab.

---

## What you see in the grid

Rows usually reflect a **mismatch** between what was **scheduled/published** and what was **actually clocked** (or missing).


| Concept | Notes |
| --- | --- |
| **Employee** | Who the row belongs to |
| **Error type / reason** | e.g. missed shift, clock mismatch — wording depends on product |
| **Scheduled vs actual** | Summary or columns comparing planned and worked time |
| **Actions** | Per-row actions such as **Submit**, **archive**, or **remove** (exact verbs depend on build and permissions) |


If **Errors (0)** for the requested day and there is no qualifying mismatch, that is often **expected** — see [Seeding](#seeding-errors-tests--demos).

---

## Per-row actions


| Action | When to use |
| --- | --- |
| **Submit** (or equivalent) | Scenario requires pushing the timecard forward from the error queue after fixing or accepting the situation |
| **Archive** / **Remove** | Scenario asks to clear the row without the same outcome as Submit — follow the test’s wording |


Confirm any **dialogs** (e.g. destructive archive) when the test expects the change to persist.

---

## Bulk actions

When the grid supports **row checkboxes**:

1. Select one or more rows (header checkbox for **select all** if present).
2. Use the **bulk** toolbar action the test names (e.g. bulk submit or bulk archive).

Respect **permissions**: some actions may be disabled for certain roles.

---

## Relationship to the main timecard list

- The **main** Timesheet list focuses on **timecards** for the period; **Errors** focuses on **issues** that still need attention.
- Clearing an error often involves **actual** clock data, **Schedule** changes, or **Submit** from this tab — the test should say which path to take.

---

## Seeding errors (tests / demos)

To get **Errors (N)** with **N ≥ 1**:

1. On **Schedule**, use a **past** day (before “today” in the product) and place or edit a **published** shift for the employee.
2. Open **Timesheet** for that **same date** and brand → **Errors**.

Typical pattern: a **published** shift **without** matching **actual** clock times produces rows such as **Missed a shift** until you **Submit** or **archive/remove** per the scenario.

More context: [Seeding data for Errors](./Timesheet.md#seeding-data-for-errors-tests--demos) in [Timesheet](./Timesheet.md).

---

## Related


| Resource | Notes |
| --- | --- |
| [Timesheet](./Timesheet.md) | Main module doc, Final FWW, timecard panel |
| [Timesheet README](./README.md) | Folder index |
| [Harri navigation](../navigation/harri-employer-navigation.md) | Brand and menus |


---

## Automation hints


| Topic | Hint |
| --- | --- |
| **URL** | After selecting **Errors**, the URL often includes `tab=ERRORS` together with `date`, and sometimes `type=DAY` or week parameters — assert the **date** matches the scenario. |
| **Sub-tab** | If automation must target **Hourly** vs **Salaried**, prefer **visible tab text** and employment type known from test data over fragile indices. |


