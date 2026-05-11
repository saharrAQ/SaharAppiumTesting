# Attendance

Coverage for **availability**, **time off**, **absence**, **sickness**, and **team requests** flows: requests, approvals, and calendar interactions where they apply. **Account-level** leave settings (**holiday / annual leave** plans, blocked days, public holidays, etc.) live here too — see [Holiday and absence settings (account / WFM)](./holiday-absence-settings.md) (reach via **Settings → Workforce management** using **Holidays and absences** or **Annual leave and absences** per region — not from **Requests**).

**Wording:** **Time off** and **Absence** are separate features (different **Requests** entries and behaviors). When documentation or a test case says **holiday** or **absence** (including **Holiday** as an absence reason or **holiday / annual leave** plans in CoreHR/WFM), that refers to the **absence** side of the product—**not** the **Time off** request list/modal. **Republic of Ireland–oriented** brands often say **annual leave** where UK builds say **holiday** for the same concepts. See [Requests management — Terminology](./requests-management.md#terminology-time-off-vs-absence).

## Scope and shell location

These areas are reached from the app shell **left navigation** under the **Requests** group (alongside other top-level items such as Alerts, Announcements, and Feedback). See [Navigation — Requests](../navigation/harri-employer-navigation.md#navigate-to-requests-sidebar) for how to open that menu.

---

## Availability

Employee **availability** preferences and constraints (when someone can or cannot work), as exposed under **Requests → Availability**.

**List page** (filters, sort, tabs, expanding a row, **ACTIONS**): see **[Requests management — Availability requests list](./requests-management.md#availability-requests-list-page)** and **[List actions and controls](./requests-management.md#list-actions-and-controls-summary)**.

**Detailed procedures** (new request flow, weekly grid and `data-id` day mapping, painting, **pre-submit verification against the test case**, submit validation, timeline alignment, resize-from-end, and **Add week 2** / two-week repeating variance): see **[Requests management — Availability](./requests-management.md#availability)**.

---

## Time off

Employee **time off** requests and approvals, under **Workforce Management → Requests → Time off** (see [Navigation — Requests](../navigation/harri-employer-navigation.md#navigate-to-requests-sidebar); expand **Workforce Management** if **Requests** is not visible).

**List page** (sort, filters, tabs, table columns, empty state): see **[Requests management — Time off requests list](./requests-management.md#time-off-requests-list-page)** and **[Time off: list actions and controls](./requests-management.md#time-off-list-actions-and-controls)**.

**New request** (dates, **All Day** vs **From**/**Until**, reason, Save): see **[Requests management — Time off](./requests-management.md#time-off)**.

---

## Absence

Employee **absence** requests and manager handling (distinct from **Time off** in this shell), under **Workforce Management → Requests → Absence** (see [Navigation — Requests](../navigation/harri-employer-navigation.md#navigate-to-requests-sidebar); expand **Workforce Management** if **Requests** is not visible).

**List page** (sort, filters, tabs, table columns that change by tab, **new request**): see **[Requests management — Absence requests list](./requests-management.md#absence-requests-list-page)** and **[Absence: list actions and controls](./requests-management.md#absence-list-actions-and-controls)**.

**New request** (calendar date range, absence reason, manager notes when required, optional documents): see **[Requests management — Absence](./requests-management.md#absence)**.

**View / approve** (details modal, optional accrual grid for approvers): see **[Absence details (View)](./requests-management.md#absence-details-view)**.

---

## Sickness

Employee **sickness** requests and return-to-work handling, under **Workforce Management → Requests → Sickness** (see [Navigation — Requests](../navigation/harri-employer-navigation.md#navigate-to-requests-sidebar); expand **Workforce Management** if **Requests** is not visible).

**List page** (sort, filters, tabs: **Open** = future-dated sickness, **Returned to Work** = once the period is in the past, **Closed** = closed by manager, **Deleted**; table columns, **new request**): see **[Requests management — Sickness requests list](./requests-management.md#sickness-requests-list-page)** and **[Sickness: list actions and controls](./requests-management.md#sickness-list-actions-and-controls)**.

**New request** (employee with optional **Search...** picker; dates; reason; **Manager Notes** may become required; **Paid Days** grid for some reasons; optional documents): see **[Requests management — Sickness](./requests-management.md#sickness)** and **[New request](./requests-management.md#new-request-new-sickness-request)**.

**View / edit** (details modal with paid-day grid, return-to-work documents, History): see **[Sickness details (View)](./requests-management.md#sickness-details-view)**.

---

## Team requests

**Team requests** under **Requests → Team requests** (manager or team-oriented request handling).

It's a report that shows all team requests per week or per month.

---

## Related

- [Holiday and absence settings (account)](./holiday-absence-settings.md) — route `activeTab=ABSENCE`; UK vs Ireland labels; **Create holiday plan** vs **Create Annual Leave Plan** modal; blocked days; public/company holidays
- [Requests management](./requests-management.md) — type-by-type headings (Availability, Time off, Absence, Sickness, Team requests) for detailed notes
- [Navigation — Requests](../navigation/harri-employer-navigation.md#navigate-to-requests-sidebar)
- [Scheduling](../scheduling/README.md) — schedule impact of time away
- [Employee profile — leave / absence (`tab=absences`)](../core-hr/employee-profile.md#holiday-absences-sub-tab) — assign **Holiday** (UK) or **Annual leave** (Ireland) plan from Core HR

