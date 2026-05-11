# Forecasts & Labor — week list (MCD)

**Route:** `/mcd-labor`  
**Heading:** **Forecasts & Labor**

## Table columns

| Column | Meaning |
| --- | --- |
| **Week** | Relative label plus range (e.g. *Next week Apr 13 – Apr 19*, *This week …*, *N weeks ahead/ago …*). |
| **Sales Projection** | Currency total for the week. |
| **Guests Projection** | Guest count for the week. |
| **Menu Items Projection** | Menu Items count for the week. |
| **Forecasting Status** | Examples: **Not projected**; **Reprojected** (the UI may show a reprojection or effective date). |
| **Actions** | See below. |

## Actions by status

- **Not projected** (often with `$0.00` / `0` guests — but past weeks can still show **Not projected** even if Sales/Guests cells have values): primary action is a link **Generate Labor Forecast**.
- **Reprojected** (with forecast data present): two icon actions — **Edit** (pencil) and **Regenerate** (circular arrow). Accessible names in the tree may appear as icon glyphs only.

**Naming note:** In conversation these map to **generate**, **edit**, and **regenerate**; the list uses the **Generate Labor Forecast** label when the week is not yet projected.

## Which weeks to use

- Use the **current week** and **future** weeks to **generate labor** from this screen.
- Weeks need **forecast data**: **Sales Projection**, **Guests Projection** and **Menu Items Projection** (and downstream use of that data) must be in a usable state for the scenario — if projections are zeros labor cannot be generated (consider it as blocker).

**MCD-specific:** Forecast data for the MCD labor model should **not** be entered via the **Schedule** forecasting modal. The detailed MCD forecast-entry path for generation is TBD in this doc.

