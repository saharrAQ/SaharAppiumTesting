# Schedule costing report (full burden)

Opened from the [schedule ticker](./schedule-views.md#schedule-ticker) via the control next to **Total scheduled cost**. The modal title is **Schedule costing report** with a date scope that matches the view: a **single day** in daily view, or a **week range** (start–end) in weekly view.

## Brand setup variance

**Brand configuration** can change what appears in this modal. You may see **additional or different fields**—extra **filters**, **table rows**, **columns**, or metrics—compared to another brand. The sections below describe a **typical** layout; **do not** treat the lists as exhaustive. **Verify** filters, rows, and fields against the **brand under test** when automating or asserting behaviour.

## Filters (top of the modal)

Typical controls:

- **Combined / Forecasted / Actual** (or similar)—which basis to use for combined figures.
- **Revenue centers** (e.g. all vs specific centers).
- **Categories** (e.g. all vs a category).
- **Positions** (e.g. all vs a position).
- A **settings**-style control (gear) may appear for additional options.

## Table layout

- **Weekly:** One **column per day** (weekday + date) plus a **Total** column.
- **Daily:** Same **row types**; columns reflect the **single day** in scope (not a full week of day columns).

## What appears in the report (typical rows)

### Sales and guests

- **Total Sales Forecast** (per day and total).
- **Total Actual Sales** (per day and total).
- **Total Sales Variance** (per day and total; may show amount and %).
- **Guests Forecast** (per day and total).
- **Actual Guests** (per day and total).
- **Guests Variance** (per day and total; may show count and %).
- **TPCH** (per day and total).

### Labour by pay type

Below sales/guests, the report often has **several collapsible sections**—one **per pay type** that appears on the schedule. Labels vary by brand and setup; examples include **Hourly**, **Salaried**, and **Shifty** (sometimes used for **weighted shifts**).

- Each section shows **scheduling data only for employees with that pay type** on the schedule, for the report scope: **that calendar day** in daily view or **that business week** in weekly view.
- Typical rows **inside a pay-type section** (wording may include the pay type, e.g. “Hourly Head Count”):
  - **Hours**, **Cost**, **Other Cost** (Other Cost may expand for detail).
  - **Total Shifts**, head count, **Total … Labor Cost**, **Full Labor %** (per day and/or total as shown).

You may see **only some** of these sections if the schedule has no employees in a given pay type for that scope, or if **brand setup** hides or renames them—see [Brand setup variance](#brand-setup-variance).

### Totals section

The **Totals** block at the **bottom** rolls up figures **across all pay types** (Hourly + Salaried + Shifty, etc.)—**combined**, not per pay type.

- **Totals** header row.
- **Total Hours**, **Hours Variance**.
- **Total Head Count**, **Head Count Variance**.
- **Total Shifts**, **Shift Variance**.
- **Total Labor Cost**, **Labor Cost Variance**, **Full Labor %**.

Some row labels include **info** affordances (e.g. definitions or how a figure is calculated).

## Editing actuals vs forecasts

**Total Actual Sales** and **Actual Guests** are **editable** (inline / pencil-style controls) **only for days in the past**. **Future** days are **not** editable for those actuals. Forecast lines (e.g. sales forecast, guests forecast) use their own edit controls where the product allows forecast entry for that day.

**Schedule grid vs this report:** Entering or changing **forecasted sales** (and related revenue-center inputs) from the **Schedule** screen—**ticker**, **Totals** strip, **Daily** revenue forecast (**Hour by hour** path)—is documented in [forecasted sales management](./forecasted-sales-management.md). This **Schedule costing report** is a **separate** modal opened from the ticker; its **inline** edit rules for actuals/forecasts are as above.

## Related

- [Schedule views](./schedule-views.md) (schedule ticker and daily vs weekly context)
- [Forecasted sales management](./forecasted-sales-management.md) (forecast entry from Schedule)
- [scheduling README](./README.md)
