# Forecasted sales management

This page covers how **forecasted sales** (and related forecast inputs) are supplied in Harri: **in Schedule via the ticker** ([Schedule](#forecasted-sales-management-schedule)), or **via Sales Feeds** ([Sales Feeds](#forecasted-sales-management-sales-feeds)) when that integration is used.

---

## Forecasted sales management (Schedule)

On **Schedule**, **forecasted sales** (and related forecast inputs) are edited through a **Revenue forecast** modal opened via **pencil** controls under **Sales Revenue** in the **schedule ticker** (bottom of the view).

**Terminology:** [Common knowledge (WFM)](../application-overview.md#common-knowledge-wfm) defines **business day (BD)** and **business week (BW)** (including when a BD spans more than one calendar day).

**Prerequisites:** correct **brand** and **Schedule** open—see [Harri navigation](../navigation/harri-employer-navigation.md). Use the **date / week navigator** (and [schedule views](./schedule-views.md)) to land on each **calendar day** in scope; when the target day is **many** steps away, prefer **clicking the date** and using the **calendar** instead of repeated **previous / next**—see [Faster navigation (calendar vs stepping)](./schedule-views.md#faster-navigation-calendar-vs-stepping). **Forecast entry itself** is always from **Daily schedule**—see below.

### Mandatory: Daily view + Hour by hour only (forecast entry)

**All** forecast entry for sales management—creating, editing, or clearing values—must be done from **Daily schedule** using the **Hour by hour** path in the daily revenue forecast modal. **Do not** use the weekly revenue forecast modal or weekly-view shortcuts for input, even when the scenario spans a full business week and even when that means **more steps** (one day at a time, full interval grids, repeated saves).

---

### Brand configuration

- **Revenue centers (RCs)** (and whether a **Total** aggregate appears) come from **brand setup**. They **can differ between brands**, **may not appear**, or the UI may expose **additional forecast fields** beyond **sales** and **guests**.
- **Hour-by-hour time axis:** Which **hours** appear (the effective **business day** window) comes from the brand’s **business day** setup—the timeline is **not** identical across all brands.
- **Interval length:** The step between time rows in **Hour by hour** mode is **brand-dependent**—examples include **15 minutes**, **30 minutes**, or **hourly**; other setups may exist. **Do not** hard-code interval count or labels for another brand.
- **Do not** assume the same labels, row counts, or columns as another brand. **Verify** what the brand under test shows before asserting or automating.

---

### Entry points (Daily schedule)

| Location | What opens |
| --- | --- |
| **Schedule ticker** → **Sales Revenue** | **Pencil** opens a **menu**: **Hour by hour** or **All day** for the **selected calendar day** only. The ticker may also show a **compact Sales / Guests** summary next to the control when interacting. |

In **Daily schedule**, the **ticker** is the entry for forecast edits for **that day**.

**Product note:** In **Weekly schedule**, the same **Sales Revenue** control may open a different (weekly aggregate) dialog. Agents **must not** use that path for forecast management—switch to **Daily schedule** and follow [Mandatory: Daily view + Hour by hour only](#mandatory-daily-view--hour-by-hour-only-forecast-entry).

---

### Daily revenue forecast modal

**Typical title:** **Daily revenue forecast** with a **single calendar date** (some brands use **Revenue forecast** or similar wording—**verify** in-app).

Shared footer on these modals: **Copy from**, **Cancel**, **Save and Apply**.

#### Hour by hour

- **Revenue center radios** (including **Total**) when the brand exposes revenue centers.
- **Weekday controls (when shown):** Some dialogs include **Sun**–**Sat** (or similar) controls so you can change **which day** you are editing **inside** the modal. When those controls are present, use them to move across days in scope; you may not need to advance the **schedule** date or week navigator for each day separately.
- **Table:** Time **rows** follow the brand’s **business day** (start/end and which slots appear) and **interval** length—see [Brand configuration](#brand-configuration). Columns are typically **Total Sales Forecast** and **Guests Forecast** (and possibly more per brand), plus a **Total** summary row at the bottom.

##### Hour by hour (all RCs, one save)

Open **Hour by hour** once, select **each named revenue center** in turn (not **Total**, when **Total** keeps inputs read-only), fill **sales** and **guests** (and any other editable columns the brand shows) for **all intervals** for that RC—using **weekday controls** in the modal when present to cover each day in scope—then switch to the **next** RC and repeat, then click **Save and Apply** **a single time** for that modal session. You **do not** save after each RC or after each weekday tab; you save once after finishing **all** RCs (and **all** relevant weekdays, when those controls exist). See [Filling forecast data](#filling-forecast-data) for the step-by-step order.

This **one save after all RCs** preference applies to **Hour by hour** entry.

- **Per-day totals and intervals:** When you enter **sales for a day** in **All day** mode (or another aggregate mode the UI offers), the product **automatically distributes** that amount across the **hour-by-hour** interval rows for that day. **How** the split is done (even spread, etc.) can vary—**verify** on the brand if the test depends on the breakdown. Prefer **Hour by hour** for direct interval control unless the test says otherwise.
- When **Total** is selected at the **radio** row, **inputs are often disabled**; choose a **specific revenue center** to enable **spinbutton** editing—**verify** on the brand under test.
- **Copy from:** Nested **Copy From** — for **daily** scope this is typically a **single date** field; **Copy** stays disabled until a date is selected.

---

### Use Realistic forecast values

Unless the test **explicitly** calls for **All day** or other non-hourly modes, apply these guidelines in **Hour by hour** mode—see [Filling forecast data](#filling-forecast-data) and [Mandatory: Daily view + Hour by hour only](#mandatory-daily-view--hour-by-hour-only-forecast-entry).

Use magnitudes that look like a **real restaurant location** unless the **test case** specifies exact numbers, stress volumes, or other deliberate criteria.

- **What “realistic” means (primary rule):** Realism is about **plausible amounts per interval**, not about omitting parts of the day. For example, a **15-minute** row should not hold a value that could not occur in that slice (e.g. tens of thousands of dollars in sales for one short interval at a typical site).
- Values should be different between days (unless the test case specifies otherwise); **do not** apply the same numbers on each day when filling multiple days.
- Avoid decimal values for **Guests** or **menu items** unless the scenario requires them.
- Try to get daily sales total to be between **$1,000–$5,000** (order of magnitude); plan interval values before filling so the day total lands in that band.
- Fill in data for all intervals through the end of the **business day** for each day.
- **Avoid** using the same values for every interval—vary guests and menu items realistically across the day.

---

#### Filling forecast data

Use this sequence whenever the scenario asks you to **fill forecast** in **Hour by hour** (aligned with [Hour by hour (all RCs, one save)](#hour-by-hour-all-rcs-one-save)).

- **Start in Daily schedule** on the **correct calendar day** for the scenario (use the **date / week navigator**; if reaching that day needs **many** steps, use the **calendar** from the date control—see [schedule views — Faster navigation](./schedule-views.md#faster-navigation-calendar-vs-stepping). Do not silently switch days—see workspace rules on requested dates).
- Open **Hour by hour** from the **Sales Revenue** pencil in the **schedule ticker** (see [Entry points](#entry-points-daily-schedule)).
- **Revenue centers:** If **Total** is selected and inputs are **read-only**, switch to a **named** revenue center. Work **one RC at a time**: finish that RC completely before moving to the next—**do not** click **Save and Apply** in between RCs.
- **Interval rows:** For the **current** revenue center, fill **every time row** the grid exposes—the grid is **scrollable**, so scroll through and cover all interval rows (skip only label/summary rows such as **Total**). Fill **all editable numeric columns** the brand shows (e.g. sales, food, guests, menu items)—**verify** column names on the brand.
- **Weekday controls inside the modal (Sun–Sat or similar):** When those buttons/tabs are present, they define **which calendar day** you are editing **inside the same modal**. For the **current** RC, fill **all intervals for Sun**, then **Mon**, then continue through **Sat** (complete the **full week in scope** for that RC). Then select the **next** RC and repeat the same **Sun → … → Sat** pass. **Still only one Save and Apply** after **all** RCs are filled for **all** relevant weekdays—see next bullet.
- **No weekday row in the modal:** The modal may cover **only** the **selected schedule day**. Then fill **all intervals** for each RC for **that** day, **one save** after all RCs; advance the **schedule** date / navigator for the next calendar day and repeat the flow if the scenario spans multiple days.
- **Save once:** Click **Save and Apply** **only after** the last required RC has **all** required intervals (and weekdays, if applicable) entered—see [Hour by hour (all RCs, one save)](#hour-by-hour-all-rcs-one-save).
- **Check the ticker:** **Sales Revenue** (and related summary fields, if shown) should **update** and **not** stay at zero after **Save and Apply**, unless the scenario expects otherwise.
- **Multiple schedule days:** If you must repeat for another **schedule day**, move the **navigator** to that day (use the **calendar** when it is faster than stepping—see [Faster navigation](./schedule-views.md#faster-navigation-calendar-vs-stepping)), open **Hour by hour** again, and enter **different** values than the previous day (vary amounts per interval and per day unless the test case fixes specific numbers).

---

### Automation hints (Playwright / MCP)

Use this section to avoid common **selector and timing** issues when driving the **Daily revenue forecast** modal with browser automation.

#### What to fill (inputs vs accessibility tree)

- The grid exposes **numeric cells** as **`input[type="number"]`** inside the table rows (often wrapped so snapshots also show **`role="spinbutton"`**).
- **Prefer targeting `input[type="number"]`** per row (two inputs per interval row when the brand has **Total Sales Forecast** + **Guests Forecast**) for **`fill()`** / clear-then-fill. Relying only on the outer **spinbutton** role from a snapshot can fail to update **Angular** `ngModel` reliably on some builds.
- **Skip rows** that are not interval lines: if a row has **fewer than two** number inputs (e.g. summary **Total** row), do not treat it as an hourly slot.

#### Revenue center “radios”

- The **native `<input type="radio">`** is often **not** the visible hit target; the app uses **labels** / styled rows.
- **Click the visible label** (or container) whose text matches the **revenue center name** (e.g. **Front Counter**). **`getByRole('radio', { name: '…' }).click()`** may **time out** (“not visible”) because Playwright insists on the hidden input.
- Keep selecting **named** RCs for data entry; leave **Total** for read-only aggregate when inputs stay disabled there.

#### Save and ticker refresh

- Prefer **`getByRole('button', { name: 'Save and Apply' })`** for the footer primary action. **Do not** depend on a fixed snapshot **`ref`** for this button—**refs change** after re-renders.
- After **Save and Apply**, **wait** for the modal to close (or for a short **settled** delay) before asserting. The **Sales Revenue** line in the ticker can show **$0.00** briefly until **forecast** data reloads—**do not** immediately **fail** on the first snapshot; **re-snapshot** or wait **1–3s** if the save succeeded in the UI.

#### Multi-day / full week

- If the modal has **no** Sun–Sat controls, repeat: **change the schedule day** with the **in-app date / week navigator** (use the **calendar** when the next day is **not** adjacent—see [Faster navigation](./schedule-views.md#faster-navigation-calendar-vs-stepping)), open **Hour by hour** again, fill all RCs, **Save and Apply** once per day.
- Keep **`browser_run_code`** blocks **bounded** (per modal or per day): very long loops + long **`waitForTimeout`** can hit **tool timeouts**—split by day or use **event-based** waits (e.g. dialog detached) where possible.

---

### Related (Schedule)

- [Schedule views](./schedule-views.md) — ticker, daily vs weekly scope, navigator.
- [Schedule costing report (full burden)](./schedule-costing-report-full-burden.md) — costing modal from the ticker; **actuals vs forecasts** editing rules there differ from schedule forecast entry points above.
- [scheduling README](./README.md)

---

## Forecasted sales management (Sales Feeds)

**Sales Feeds** is the path where forecast data is ingested **outside** the Schedule UI (for example file-based or integration-driven feeds). For each feed below, add navigation, prerequisites, file format or handoff, validation, how data appears in Schedule or Forecasts & Labor, and automation hints when known.

### Generic Feed

*(Add knowledge: how the generic feed is configured, expected inputs, and verification.)*

### Datamind

*(Add knowledge: Datamind-specific behavior, credentials or routing, and verification.)*

### MITRA

*(Add knowledge: MITRA-specific behavior, credentials or routing, and verification.)*

### Raising Canes

*(Add knowledge: Raising Canes–specific behavior, credentials or routing, and verification.)*
