# Labor projections (`mcd-labor-projections`)

**Typical URL pattern:** `/mcd-labor-projections?id=<contextId>&date=<YYYY-MM-DD>`  
**Page title:** Often **Harri** (browser tab text may read like `HARRI | …`).
**Context:** Opened from the **Forecasts & Labor** week list (e.g. via **Regenerate** on a **Reprojected** week). The `date` parameter aligns with the selected week (commonly **week-start Monday** in session examples).

## Header toolbar

| Control | Role |
| --- | --- |
| **Forecasts & Labor** | Product area label. |
| **View Historical Data** | Dropdown — **Select Data**; options include **Original data**, prior week ranges, **Same week last year**. |
| **Drivers** | Multi-select (e.g. Window, Curbside, Delivery, Drive-Thru, menu/station drivers, Floor). **Clear all** available. |
| **Daypart** | Multi-select (Breakfast, Lunch, Snack/Afternoon, Dinner, Late night). **Clear all** available. |
| **Time Selector** | Mode (e.g. **Hourly**). |
| **Wrench** | Settings-style control (exact label varies). |
| **Week range** | Static range for the open week (e.g. **Apr 13, 2026 - Apr 19, 2026**). |
| **Generate Schedule** | Pushes to **Schedule** (e.g. daily view). **Not** the same as “generate labor only” — use only when the scenario intends to open Schedule. |

## Business week / business day

- **Day strip** (Mon–Sun tiles with weather): reflects the brand’s **business week (BW)** configuration.
- **Time** column: hourly **intervals** sit inside the brand’s **business day (BD)** rules (operating window), not necessarily calendar midnight–midnight.

## Main grid

- **Columns:** **Time** | **Sales** | **Guests** | **Menu Items** | **Variable and/or Floor Need** (tooltip: labor need depends on selected filters).
- **Hour rows:** Expandable (chevron). Expanding an hour shows **per-driver** sub-rows (e.g. DRIVE THRU, HASHBROWN, WINDOW, …, **FLOOR**) with the same measures; totals roll up to the hour.

## Adjustments / Replace (sidebar)

Summary strip next to the grid lists **Adjustments** and **Replace**; see [adjustments-and-replace.md](./adjustments-and-replace.md).
