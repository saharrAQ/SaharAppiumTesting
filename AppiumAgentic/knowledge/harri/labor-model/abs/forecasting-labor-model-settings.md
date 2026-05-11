# Forecasting & labor model settings (ABS)

**Scope:** Where **schedule templates**, **guided hours**, **fixed hours**, and related **labor model** options are configured for **Activity-Based Scheduling (ABS)**–style labor. These settings define what **Forecasts & Labor** can use when mapping templates and generating labor.

**Not** the same screen as **Forecasts & Labor** (`/forecasts-and-labor`)—that is the **week list → generate → projection** path. See [forecasts-labor-abs-flow.md](./forecasts-labor-abs-flow.md).

---

## How to open

- **Settings** (shell) → area that includes **Schedule** / **Workforce Management** configuration (exact menu label varies by shell).
- Open **Forecasting and labor models** (wording may read **Forecasting and labor** or similar).
- **Reference URL pattern (observed):** `…/schedule-settings?activeTab=FORECASTING` on the app base URL from `HARRI_EMPLOYER_URL`.

**Prerequisites:** correct **brand** in the tenant switcher. Prefer **menu navigation** unless a test explicitly asks for a URL; see [harri-employer-navigation](../../navigation/harri-employer-navigation.md).

---

## What this tab controls (conceptual)

| Area | Role |
| --- | --- |
| **Forecasting method** | How forecasts tie to labor (e.g. fixed ratio vs range table)—labels depend on brand. |
| **Time intervals** | Interval length used in forecasting / labor (e.g. 15 min); may interact with **Schedule** forecast grids. |
| **Merge shifts** (if present) | Brand option to merge generated shifts under the same position across revenue centers. |
| **Shift length settings** | Min/max shift length for **generated** labor (guards what the engine can produce). |
| **Operating hours** | Business-day boundaries, closed days, rules by weekday—feeds what “a day” means for templates and labor. |
| **Scheduled hours** | **Schedule templates** (range rules, positions, revenue centers, effective dates) + **scheduled fixed hours** rules. |
| **Guided hours** (if enabled) | Separate **guided templates** + **guided fixed hours**; account may show or hide this block. |

Exact field names and sub-sections **vary by tenant and product version**—always **verify on the brand** under test.

---

## Scheduled hours

- **Schedule template** table: filter by **revenue center**, **positions**, **template status** (e.g. Effective / Scheduled), **groups** (if used).
- **Create template:** defines how **scheduled** labor is driven from **forecast type** (e.g. Sales / Guests / Menu items), **position** and/or **station**, **revenue center**, **labor hours** granularity (e.g. Day vs Week), **effective period**, and **rules** (ranges, employees all day vs per increment, etc.).
- **Fixed hours (scheduled):** rules such as position, day(s), headcount, time window, effective period—separate from the range template rows.
- **Save** (or equivalent) persists changes for this card; use **Discard** to abandon.

---

## Guided hours

- Often behind a **Guided hours** toggle. Prefer the visible **switch** (e.g. automation hook for the guided switch) rather than only the hidden checkbox, so the whole control receives the click.
- When **on**, the UI shows its own **schedule template** table and **Create template**, plus **Add fixed hours** for **guided** fixed hours (distinct from scheduled fixed hours).
- **Save** may apply to the whole forecasting settings section—confirm whether one save covers both scheduled and guided blocks on your tenant.

---

## Link to “generate labor”

**Forecasts Templates** (`/forecasts-templates/…`) lists **only** the **RC / position** (and **station**, when applicable) combinations that **exist in forecasting settings** (and related org setup, e.g. positions on revenue centers). If a combination does **not** appear on that mapping screen, it was not configured here—you must **define** it under **Forecasting and labor models** (templates, fixed hours, toggles, effective dates as needed) before it can show up for template selection.

Generation is only viable when this tab (and related org setup) covers the **RCs and positions** the scenario needs: **range table** paths rely on **scheduled** / **guided** templates; **fixed ratio** paths rely on the corresponding **forecasting** configuration—see prerequisites in [forecasts-labor-abs-flow.md](./forecasts-labor-abs-flow.md). **Prefer** **creating** or updating **templates** (and related rules) for those **RC + position** combinations **before** running generation on **Forecasts & labor**; on the **Forecasts Templates** mapping step, **select only** what the **test case** requires.

- Templates and fixed-hour rules configured here supply the **dropdown lists** and **defaults** used on:
  - `/forecasts-templates/YYYY-MM-DD` (template mapping per week, when that step appears), and/or
  - **default mapping** so `/forecasts-templates/…` is skipped when defaults are sufficient.

If generation errors mention **forecasting settings**, **deleted positions**, or **invalid templates**, fix the underlying configuration here (or in org/position setup) before retrying. See [forecasts-labor-abs-flow.md](./forecasts-labor-abs-flow.md).

---

## Automation hints

### Tests and schedule templates (agents)

- When a scenario needs a **specific** labor rule set (e.g. guest ranges, single revenue center and position, effective week), **create a new schedule template** for that run (distinct name, effective period covering the target business week), then **map and use only that template** in **Forecasts & Labor** / **Forecasts Templates** as the test requires. **Prefer creating new templates** and using them in the test **instead of** editing existing shared templates—unless the test case **explicitly** says to update a named template.
- **One template per test case** is fine; avoid reusing or **bulk-editing** templates across unrelated cases.
- **Scope edits narrowly** to the template you just created (one **Create template** / **Edit** flow). **Do not** apply bulk UI actions inside the modal (e.g. changing every matching dropdown in one pass) that can touch **multiple rules or rows** at once—those can break validation or unintentionally change more than the intended rule block.
- This aligns with **create data first** in [`Testing-Agent.md`](../../../../.cursor/agents/Testing-Agent.md): the run **owns** the new template.

- **Select2 / overlays:** some dropdowns leave a full-page mask; dismiss safely without closing the parent modal—see [harri-ui-select2](../../../../.cursor/skills/harri/ui/harri-ui-select2/SKILL.md) and [harri-ui-escape](../../../../.cursor/skills/harri/ui/harri-ui-escape/SKILL.md).
- **Multi-select template lists** on the forecasts mapping screen use `automation` attributes such as `template_<Position>_<RC scope>`; scope template clearing and selection to the correct widget when several rows share similar labels.
- **Honor effective dates and requested weeks** in tests: templates must be **effective** for the business week you generate—see workspace rules on dates.

---

## Related

- [Forecasts & Labor — ABS flow](./forecasts-labor-abs-flow.md) — week selection, template mapping, projections, adjustments.
- [ABS README](./README.md)
- [Labor model README](../README.md)
- [Forecasted sales management](../../scheduling/forecasted-sales-management.md) — forecast **inputs** on Schedule.
- [Harri navigation](../../navigation/harri-employer-navigation.md) — brand switcher and WFM entry points.
