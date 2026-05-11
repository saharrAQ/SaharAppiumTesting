# Business day (BD) configuration — source, meaning, and test usage

Cross-cutting WFM reference: **where BD rules come from**, **how to read them**, and **how agents should validate behavior** so Schedule, Timesheet, shifts, and clock times stay consistent. Complements [Application overview — Common knowledge (WFM)](../application-overview.md#common-knowledge-wfm).

---

## Why this matters

Brand-level BD settings define **what counts as one business day** and **how weeks line up**. **Location** BDs in Schedule and Timesheet follow this configuration. **Shifts** and **clocked time** are expected to **adhere** to the same boundaries (including overnight spans and extensions). Tests that touch “which day does this belong to?” must align with **this** config for the **active brand context**, not calendar midnight alone.

---

## Where the configuration comes from (API)

For a loaded WFM session, brand operating context is often loaded via TeamLive-style brand settings, e.g.:

- `POST` `…/teamlive/api/v3/brands/{brand_id}/settings` (gateway; response body contains brand payload).

The **`brand_id`** in the path is not a fixed constant: it reflects the **selected brand/location from the switcher** (and sometimes the **parent** brand id when the user has access to **multiple locations** under one parent — the client may call settings using the **parent** id while the UI shows a **child** location). **Do not** hardcode a numeric id in assertions; match a **pattern** (e.g. `/teamlive/api/v3/brands/\d+/settings`) or read the id from the request URL for the current session.

Navigating to **any** WFM page (Schedule, Timesheet, and other Workforce Management areas that load the same brand context) is enough for the client to **fetch** this settings payload in typical flows — so the response is available **after** those navigations when you need to interpret BD.

---

## Fields to use when interpreting BD (typical brand object)

From the brand object in that settings response (names may vary slightly by version):

| Field / structure | Role |
| --- | --- |
| `startDayOfWeek` | Business **week** start (e.g. `SUN`) — aligns with **BW** in the overview doc. |
| `business_day` | Array of **effective-dated** rows. Each row describes BD boundaries from `start_date` onward. |


Each `business_day` row often includes:

- `open_time`, `close_time` — Offsets in **seconds from midnight** (same encoding used elsewhere for “time of day”).
- `close_time_extension` — Extra seconds **after** the nominal close boundary when the operational day may still count under that BD (e.g. late activity). This is part of **how far an overnight shift or clock may legally end** after the boundary—see [Overnight shift end time and extension hours](#overnight-shift-end-time-and-extension-hours-brand-configuration).
- `start_date` — When this row becomes effective (ISO date string).

**Reading the same open and close (e.g. both 28800 = 08:00):** Commonly this defines the **rolling boundary**: one BD runs **from that clock time on one calendar day to the same clock time the next calendar day**, which is why a single BD can **span two calendar dates** (see [Common knowledge (WFM)](../application-overview.md#common-knowledge-wfm)). `close_time_extension` adds optional duration **after** that next-day boundary when needed.

Exact enforcement (which UI uses extension, rounding, etc.) is product behavior; the **numbers** are the configuration source of truth for boundaries.

---

## Overnight shift (Harri terminology)

In Harri, **overnight shift** means a **shift or clock that crosses two business days**—i.e. the span is defined by **BD boundaries**, not by crossing **calendar midnight (12:00 AM)**. A wall-clock span that crosses midnight might still fall **within a single BD** if your brand’s BD does not roll at midnight; conversely, **overnight** in the product sense is about **start BD → next BD**.

### Common mistake: night shift wall times vs Harri overnight

Automation and informal language often treat **overnight** as “late evening through early morning” (for example **10:00 pm → 6:00 am** because that **crosses 12:00 AM**). **That is not sufficient** for Harri:

| Wrong default | Why |
| --- | --- |
| Picking generic **pm → am** times as a template | Harri cares about **which BD** the shift **starts** and **ends** in, not whether the clock crosses midnight. |
| Equating **overnight** with **crosses midnight** | **12:00 AM** is not the BD boundary; boundaries come from **`business_day`** (**`open_time`**, **`close_time`**, **`close_time_extension`**). A shift can cross midnight and still be **one BD**; it can (in principle) avoid midnight and still span **two BDs** depending on configuration. |

**Do instead:** For a scenario such as “overnight shift **on [date]**,” anchor the shift to the **BD for that schedule column**, and set **start / end** so the span is **first BD → next BD** within the active brand’s rules (and extension). When exact times are unspecified, derive plausible times from **captured BD settings** (see [When to capture BD](#when-to-capture-bd-during-a-test-run)), not from a fixed “night shift” band.

### Overnight shift end time and extension hours (brand configuration)

The **end time** of an overnight shift or clock—how late work may run **into** the next business day or extension window—is **not** a single fixed clock time for all brands. It depends on **brand configuration**: the effective `business_day` row’s **`open_time`**, **`close_time`**, and especially **`close_time_extension`** (seconds from midnight; see [Fields to use when interpreting BD](#fields-to-use-when-interpreting-bd-typical-brand-object)). Organizations configure **extension hours** to define how much overnight activity is allowed **after** the nominal BD boundary. **Schedule** and **Timesheet** both honor the same settings so scheduled end times and actual **clock out** times stay aligned.

When testing or asserting “valid” overnight end times, read the **active brand’s** effective row (mind **`start_date`** on each `business_day` entry); do not assume a default end time without checking configuration.

**When creating or validating “overnight” work:**

- **Schedule** — Set the shift so it **starts on one business day** and **ends on the following business day** (the next BD) within the configured **extension** and BD rules—not merely “after midnight.”
- **Timesheet** — The same idea applies to **clock in / clock out** (or equivalent timecard rows): treat the span as **BD → next BD**, and respect **extension** limits from brand settings when the scenario depends on how late an overnight may end.

See also [Downstream product behavior (expectations)](#downstream-product-behavior-expectations) and the scheduling/timesheet links under [Related](#related).

---

## Downstream product behavior (expectations)

1. **Location BD** is determined by **brand** BD settings (with hierarchy/parent-brand behavior as above).
2. **Schedule** uses these BDs for **which BD** a shift or column belongs to (including overnight).
3. **Timesheet** uses the **same** BD model so edits, approvals, and costing match Schedule.
4. **Shifts and punches** should **respect** open/close/extension; mismatches between modules often trace back to **wrong brand scope** (leaf vs parent id) or **stale** context after switching locations.

---

## What agents should do when running cases

1. **Honor the test’s requested dates and periods** — Use the in-app date/week controls for **that** BD scope; do not silently move to another day because the grid is empty (see workspace rules on requested dates).
2. **Know the active brand** — After **brand switcher** changes, expect settings to refetch with the relevant **`brand_id`**; re-check BD if the scenario depends on boundaries.
3. **When the test needs BD** — Follow [When to capture BD (during a test run)](#when-to-capture-bd-during-a-test-run) below: read boundaries from the settings response, but **only when** that fits the scenario’s navigation (do not add a WFM visit whose only purpose is BD lookup).
4. **Use times inside BD boundaries when the case is generic** — If the test does not specify exact times for shifts, clocks, etc., use the captured `open_time` / `close_time` (and extension rules) so entries stay within the configured BD for the active brand.

---

## When to capture BD (during a test run)

Use this when the scenario **depends on** BD — for example: wall-clock times at BD start or end, which day column a span belongs to, or any assertion tied to `business_day` / `open_time` / `close_time`.

| Do | Don’t |
| --- | --- |
| **Capture** BD fields from the **brand settings** API response ([Where the configuration comes from (API)](#where-the-configuration-comes-from-api)) when you **already** navigate to a **WFM** page **because the test case requires it** (e.g. opening Schedule to add a shift). Inspect network traffic on that navigation (e.g. Playwright `browser_network_requests`) and read `business_day`, `open_time`, `close_time`, `close_time_extension` from the response body. | **Navigate** to Schedule, Timesheet, or another WFM screen **only** to **discover** BD — no extra “BD fetch” detours whose sole purpose is loading settings. |
| **Re-capture** after **brand or location** changes in the switcher if the scenario still needs BD (treat earlier values as stale until a new settings response for the new context). | Assume one capture at the start of the run is always valid if the user or test later changes location. |

**Summary:** BD is **observed from the same settings payload** agents already use for interpretation; the capture moment is **when WFM navigation happens for the test**, not a separate invented step.

---

## Related

- [Application overview — Common knowledge (WFM)](../application-overview.md#common-knowledge-wfm) — Short BD / BW definitions.
- [Scenario routing](../scenario-routing.md) — When to open scheduling/timesheet topic docs.
- [Schedule views](../scheduling/schedule-views.md) — Date/week navigation in Schedule; overnight shifts on the grid align with BD (see [Overnight shift](#overnight-shift-harri-terminology)).
- [Shift management](../scheduling/shift-management.md) — Create/edit shift times; use BD-based overnight definition when the case asks for an overnight shift.
- [Timesheet](../timesheet/Timesheet.md) — Timecards and clocks; same overnight definition as Schedule.
- [Common knowledge folder](./README.md) — Index of cross-cutting topic docs.

