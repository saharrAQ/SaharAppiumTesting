# Forecasts & Labor — ABS labor generation flow

**Scope:** Harri **Workforce Management → Forecasting → Forecasts and labor**, **template mapping**, **labor projections**, and **adjustments**. Terminology: [business day / business week](../../application-overview.md#common-knowledge-wfm) (BD / BW).

---

## Prerequisites

- Correct **brand** (tenant switcher).
- **Forecast data** for the target week before you generate labor (sales / guests / menu items as the brand requires). Enter this from **Schedule** via the **schedule ticker** and revenue forecast modals—see [Forecast data (Schedule)](#forecast-data-schedule) and [forecasted sales management](../../scheduling/forecasted-sales-management.md).
- **Forecasting / labor model settings** for the **revenue centers and positions** your test case needs—see [forecasting labor model settings](./forecasting-labor-model-settings.md). What is required depends on the brand’s **forecasting method** (e.g. **range table** vs **fixed ratio**—labels vary): **range table**–style setups need **scheduled** and/or **guided hours** templates covering each required **RC + position** combination; **fixed ratio**–style setups need the matching **forecasting** configuration for those **RCs and positions**. **Prefer** creating or updating those **templates** (and any other required forecasting settings) **before** you start **Generate Labor Forecast**.

---

## Generate labor flow (steps)

Follow this order end to end. **Step 2 may be skipped** when the brand already has a **default template mapping** in **forecasting / labor model settings**—the app can go straight from **Generate Labor Forecast** on the week row to **labor projection** (Step 3).

### Step 1 — Select the week

1. Open **Forecasts & Labor** (**Workforce Management** → **Forecasting** → **Forecasts and labor**). Route (reference): `/forecasts-and-labor`.
2. In the **weeks** table, find the row for the **target business week** (past or future rows are listed with a date range, e.g. Mon–Sun).
3. Confirm **Sales / Guests / Menu items** projections show the forecast data you expect for that week. If they are empty or wrong, fix **forecast entry on Schedule** first (see below)—generation depends on it.
4. In **Actions**, click **Generate Labor Forecast** for that week.

### Step 2 — Map templates (when shown)

**When this step appears:** the **Forecasts Templates** screen is shown when there is **no** usable **default mapping** (position ↔ schedule template per revenue center) configured in **forecasting / labor model settings**, or when the product requires an explicit mapping pass for that run.

**When it does not:** if **default mapping** is already defined in settings, this step may **not** appear—generation continues using those defaults and lands on Step 3. Account configuration may define defaults for **scheduled** hours mapping and, where **guided hours** is enabled, **guided** mapping as well.

**If you do see this screen:**

**Test case vs. free choice:** When the **test case** specifies **revenue centers** and **positions** (and any required template names or types), select templates for **those** RC + position rows so the run matches the scenario. When the **test case** does **not** spell out RCs/positions, choose **any** valid templates that complete the required rows so generation can proceed.

**Which RCs/positions appear:** Only **revenue centers** and **positions** (and **stations**, when the model uses them) that are **configured in forecasting / labor model settings** for this brand are listed as rows on **Forecasts Templates**. The page does **not** invent combinations that were never set up. If an **RC/position** you need is **missing**, define it there—**scheduled** and/or **guided** templates, fixed hours, and related rules as required—then return to **Forecasts & Labor** and run **Generate Labor Forecast** again. See [forecasting labor model settings](./forecasting-labor-model-settings.md).

1. Route pattern (observed): `/forecasts-templates/YYYY-MM-DD` (week-start date).
2. **Scheduled hours:** For each **position** shown, choose a **schedule template** from the dropdown (lists are brand-defined). When the **test case** names **RCs and positions**, map templates **for those** combinations only (do not substitute unrelated templates on those rows). For rows the **test case** does not care about, **any** valid template is fine. Do not invent extra mappings for RC/position combinations that are **not** in scope for the test. Mapping ties **ABS / schedule templates** to **positions** (and **revenue centers** when RC-specific; otherwise the UI may show **All revenue centers** and one mapping set).
3. **Guided hours (account-dependent):** Depending on **account setup**, the same step may also show a **separate mapping** for **guided hours** (alongside scheduled-hours mapping)—e.g. another section, column group, or template column. **Verify on the brand** whether both appear. Apply the **guided** template choices the **test case** specifies where it specifies them; where it does not, **any** valid guided mapping is acceptable. Complete **all** required mappings before generating.
4. Complete any required rows, then run the primary action on this screen (e.g. **Generate Labor Forecast**) to run the engine with those mappings.

**Errors:** validation or API errors may mention **forecasting settings**, **positions**, or **templates** (e.g. a position deleted but still referenced).

### Step 3 — Labor projection

1. After successful generation (with or without Step 2), the app opens the **labor projection** view for that week. Route pattern (observed): `/forecasts-projections/YYYY-MM-DD`.
2. Review **generated labor** for the **whole BW**: use **weekday** controls (e.g. Mon–Sun) to move day by day; under each day, **business hours** are broken into **intervals** (length is brand-dependent, e.g. 15 minutes).
3. Read **per-position** columns (and **Sales / Guests / Menu items** / **Totals** as shown) for each interval. Use header **filters** as needed (**View** Day/Week, **Revenue Centers**, week range label).

Optional next step: **Generate Schedule** (if shown) may push labor into **Schedule**—confirm behavior for your tenant if the test depends on shifts being created.

---

## Forecast data (Schedule)

For the **same calendar week** as Step 1:

1. Open **Schedule** for that brand; use **Daily schedule** and the **date / week navigator** to cover each day in scope (see [schedule views](../../scheduling/schedule-views.md)).
2. Use the **schedule ticker** → **Sales Revenue** (pencil) and the **revenue forecast** flow (**Hour by hour** per [forecasted sales management](../../scheduling/forecasted-sales-management.md)).

Honor the scenario’s **requested dates**—do not switch to another week silently.

---

## Adjustments (after projection)

**Open:** **+** next to **Adjustments** on the projection screen.

- **All Adjustment** — list of saved adjustments; **Create Adjustment** — new definition.
- **Create Adjustment** fields (typical): **Reason**, **Name**, **+/-** amount, **Amount** vs **Percentage**, **Revenue Center(s)**, **Forecast type** (Sales / Guests / Menu items), **Weekdays**, **Time** — then **Save**.

**Apply (important)**

1. **Select** the adjustment(s) with the row **checkbox**.
2. Click **Apply**.

**Reset:** icon **to the left of** **+** clears **applied** adjustments and restores the **original generated** labor; a **confirmation** dialog appears before reset.

---

## Automation hints

- **Templates first:** create or confirm **templates** (and forecasting settings) for the test’s **RCs and positions** under [forecasting labor model settings](./forecasting-labor-model-settings.md) **before** generation; on **Forecasts Templates**, use the templates the **test case** specifies for those RCs/positions when it specifies them, otherwise **any** valid mapping that completes required rows. For agent runs, **prefer new schedule templates per test case** and **avoid editing unrelated existing templates**—see **Tests and schedule templates (agents)** in that doc.
- Prefer **menu navigation** to **Forecasts and labor**; direct URLs are fine when the test names them (`/forecasts-and-labor`, `/forecasts-templates/…`, `/forecasts-projections/…`). If **default mapping** applies, expect `/forecasts-templates/…` not to appear in the path for that run.
- **Select2**-style fields (e.g. revenue center on adjustments): if a **drop mask** blocks **Save**, dismiss it (e.g. click the mask) before saving.
- **Escape** can dismiss overlays; avoid closing the parent panel by mistake—see [harri-ui-escape skill](../../../../.cursor/skills/harri/ui/harri-ui-escape/SKILL.md).

---

## Related

- [ABS README](./README.md)
- [Forecasting & labor model settings](./forecasting-labor-model-settings.md) — where schedule/guided templates and fixed hours are configured
- [Labor model README](../README.md)
- [Forecasted sales management](../../scheduling/forecasted-sales-management.md)
