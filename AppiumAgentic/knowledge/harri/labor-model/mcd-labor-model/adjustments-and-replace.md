# Adjustments and Replace (MCD labor projections)

Applies to the `mcd-labor-projections` screen. Open **Adjustments** or **Replace** via **+** beside each section.

---

## Adjustments

### List modal (from **Adjustments** **+**)

- **Title:** **Adjustments**
- **Tabs:** **All Adjustment** | **Create Adjustment**
- **Show archived** checkbox
- **Table** columns: (select) | **Name** | **Days** | **Time** | **Adjustment** | **Type** | **Forecast type** | **Reason** | **Actions**
- **Footer:** **Close**, **Apply** (enabled when selection warrants it)

### Create Adjustment tab — form fields

| Area | Components |
| --- | --- |
| **Reason** | Combobox **Select reason**; example options include **General Adjustment**, **Extreme Weather Condition**, **Sports Event**, **Local Holidays**, **Road Closure**, **Strike**, **Religious Holidays**, **Marketing Campaigns/Promotion**, and other brand-defined reasons. |
| **Name** | Text. |
| **Forecast Type** | **Drive Thru Transactions**, **Front Counter Transactions**, **Total Transactions**, **Total Sales**. |
| **WeekDays** | **Entire Week** *or* **Certain days** — if certain days, **mon** … **sun** chips (toggle). |
| **Time** | **All Day** *or* **Certain Time** — if certain time: **Start Time** / **End Time** (`h:mm a`), add/remove ranges (**+** / trash). |
| **Adjustment** | Direction **+** / **-**; numeric value; **Type** **Amount** or **Percentage**. |
| **Save** | Persists the adjustment to the list (still to be selected/applied from **All Adjustment** as needed). |


### Apply flow

1. **Save** on **Create Adjustment** (or use an existing row on **All Adjustment**).
2. On **All Adjustment**, **select** the row (checkbox).
3. **Apply** closes the modal and applies the adjustment to the projection context; the sidebar can show the adjustment name and an **Applied on** value when the UI exposes it.

**Revert:** **Revert to original system forecast** becomes available after applied changes (exact enablement follows product rules).

---

## Replace

### Opening

**Replace** section **+** opens a modal titled **Replace** (`forecast-replace-component` in automation).

### Purpose

Replace **forecast data** or **sales pattern** for a **chosen weekday** using values from a **specific source date** (and source location).

### Fields

| Field | Meaning |
| --- | --- |
| **Day** | Target **weekday** in the current business week (Mon–Sun). |
| **From** | **Calendar date** to pull data **from** (picker; format **MMM DD, YYYY** in UI). |
| **Type** | **Sales** — replace with forecast **amounts** / data for that slice; **Sales Pattern** — replace with the **pattern** (shape) rather than only point values. |
| **Source location** | Which location supplies the **From** date data (e.g. sibling locations in the account). |


### Actions

- **Cancel** — dismiss without applying.
- **Apply** — apply the replace to the projection.

After application, the **Replace** summary area can list applied replaces (e.g. vs “No applied Replaces” when empty).
