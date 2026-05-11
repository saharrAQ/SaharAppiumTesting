# Harri — Pay Runs

Pay run management interface for exporting payroll data. Pay runs aggregate approved timesheet data by pay period and provide export functionality for external payroll systems.

Pay runs are available at **two levels**:

- **GP Level** — Pay runs for a specific GP/brand (accessed via Access Portal)
- **Parent/Enterprise Level** — Pay runs for enterprise/parent locations (accessed via Workforce Management menu)

---

## Prerequisites

| Requirement | Where |
| --- | --- |
| Logged-in session, correct **brand** (tenant switcher) | [Harri navigation](../navigation/harri-employer-navigation.md) |
| GP-level access | User must have permissions for the selected GP/brand |
| Approved timecards | [Timesheet](../timesheet/Timesheet.md) — Pay runs export approved data |


---

## How to access Pay Runs

### GP Level

1. Login and switch to the desired **GP/brand** using the tenant switcher.
2. After brand selection, click the **Pay runs** button in the top action bar (right side, next to Manage permissions and Settings icons).
3. Prefer **button navigation** over pasting a URL unless the test or user explicitly asks for URL-based entry.

**URL:** `/access-portal/pay-runs/`

### Parent/Enterprise Level

1. Login and switch to the desired **enterprise/parent location** using the tenant switcher.
2. Use the shell: **Workforce Management** → **Timekeeping** → **Pay runs**.
3. Prefer **menu navigation** over pasting a URL unless the test or user explicitly asks for URL-based entry.

**URL:** `/clock-time/pay-runs`

---

## Pay Runs Page Structure

### Navigation

**GP Level:**

- **Breadcrumb:** GP/Brand name (e.g., "Sahar Payruns!!") → Settings > Pay runs (dropdown)
- **Left Sidebar:** "PayRun" button (blue, selected when on pay runs page)
- **Brand selector:** Shows current GP/brand name

**Parent/Enterprise Level:**

- **Breadcrumb:** Enterprise location name (e.g., "ENT26")
- **Left Sidebar:** Location name button (e.g., "test 26") (blue, selected when on pay runs page)
- **Brand selector:** Shows current enterprise location name

### Main Controls

| Control | Location | Purpose |
| --- | --- | --- |
| **Year selector** | Top right | Dropdown to select year (e.g., "2026"). Filters pay periods by year. |


### Pay Periods Table

The main content area displays a table with three columns:

| Column | Description |
| --- | --- |
| **Pay period** | Date range for the pay period (e.g., "Apr 04 - Apr 10", "Mar 28 - Apr 03") |
| **Frequency** | Pay period frequency (e.g., "Weekly", "Bi-weekly", "Monthly") |
| **Actions** | **Export** button — exports payroll data for the pay period |


---

## Pay Period Configuration

Pay periods are configured per GP/brand and determine:

- **Frequency** — Weekly, bi-weekly, monthly, etc.
- **Start/end dates** — When each pay period begins and ends
- **Year grouping** — Pay periods are organized by calendar year

**Note:** Pay period configuration is set up in GP/brand settings and cannot be modified from the Pay Runs page.

---

## Export Functionality

### Export Button

Each pay period has an **Export** button in the Actions column.

**When you click Export:**

1. An **Export Modal** opens with the title "Choose which locations to export in the file"
2. You can select which locations to include in the export
3. After selecting locations, click the **Export** button to generate the file

### Export Modal

The Export Modal allows you to select specific locations to include in the payroll export.

**Modal Structure:**

| Element | Purpose |
| --- | --- |
| **Find a location** | Search box to filter locations by name |
| **0 Selected locations** | Counter showing how many locations are currently selected |
| **Select status** | Dropdown to filter locations by status (e.g., Open, Closed) |
| **Check all** | Button to select all locations at once (available for some payrun provider types) |


**Locations Table:**

The table columns vary based on the **payrun provider type** configuration.

**Basic Configuration:**

| Column | Description |
| --- | --- |
| **Checkbox** | Select/deselect individual locations for export |
| **Location** | Location name (e.g., ENT1, ENT2, ENT3) |
| **Status** | Location status (e.g., "Open") |
| **Actions** | **View** button — opens the PDS (Pay Data Sheet) for that location and pay period in a new tab |


**Enhanced Configuration (with provider integration):**

Some payrun configurations include additional features based on the provider type:

| Column | Description |
| --- | --- |
| **Location** | Location name (e.g., ENT1, C1, C2) |
| **Status** | Location status (e.g., "Open") |
| **Date Last Sent** | When the export was last sent to the payroll provider (e.g. "Apr 03, 2026 - 16:03 PM"). Shows "---" if never sent. |
| **Actions** | **Check** — validates payroll data for that location (badge may show **Checked**). **View** — opens PDS in a new tab. |


**Modal Actions:**

| Button | Purpose |
| --- | --- |
| **Cancel** | Close the modal without exporting |
| **Export** | Generate and download the export file for selected locations (disabled until at least one location is selected) |


**Export availability:**

- Export is available for all pay periods, regardless of status
- Export includes only **approved** timesheet data
- Unapproved or pending timecards are not included in the export
- Must select at least one location to enable the Export button

**Payrun Provider Type:**

The pay runs interface varies significantly based on the **payrun provider type** configuration:

- **Basic configuration:** Simple checkbox selection with View button in export modal
- **Provider integration (e.g., ENT1Weekly, 1loc):** Enhanced features including:
  - **Check all** button for bulk selection
  - **Date Last Sent** column tracking export history
  - **Check** button for payroll data validation/verification
  - Integration with external payroll providers
- **Staffology configuration:** Completely different interface with:
  - **Status column** in pay periods table (e.g., "Submitted")
  - **View, Export, Finalize** buttons per pay period row
  - **Pay Run Details** page with three tabs (Pay Datasheet Status, Pay Details, Reports)
  - Advanced reporting and payroll management features

The provider type is configured at the GP/brand level and determines which interface and features are available.

---

## Staffology Configuration (Special Provider Type)

The Staffology payrun configuration provides a completely different interface optimized for UK payroll processing with Staffology integration.

### Pay Runs page structure (Staffology)

**Top Filters:**

| Filter | Purpose |
| --- | --- |
| **Select status** | Dropdown to filter pay periods by status (e.g., All, Submitted, Finalized) |
| **Select year** | Dropdown to select year (e.g., 2021, 2022) |

**Pay Periods Table:**

| Column | Description |
| --- | --- |
| **Pay period** | Date range (e.g., "Apr 12 - Apr 18") |
| **Frequency** | Weekly, Bi-weekly, Monthly |
| **Status** | Current status (e.g., "Submitted", "Finalized") |
| **Actions** | Three buttons: **View**, **Export**, **Finalize** |


**Action Buttons:**

- **View** — Opens Pay Run Details page with three tabs (Pay Datasheet Status, Pay Details, Reports)
- **Export** — Exports pay run data (functionality similar to standard export)
- **Finalize** — Opens confirmation modal to finalize and send payslips. Shows warning: "It's important that your payments are correct and verified, as this will result in finalizing and sending the payslips, Are you sure you?" with **Close** and **Finalize and Send** buttons.

### Pay Run Details Page

Clicking **View** opens a detailed page with three tabs:

#### 1. Pay Datasheet Status Tab

- **Select Closed PDS** checkbox with **Send** button
- **Status** dropdown filter (All statuses, Sent, etc.)
- **Locations Table:**
  - Checkbox for selection
  - **Location** name
  - **Status** badge (e.g., green "Sent")
  - **Actions:** **View** (opens PDS), **Reopen** buttons

#### 2. Pay Details Tab

- **Pay Period Summary Card** and **Pay Data Section** — layout and fields vary by configuration.

#### 3. Reports Tab

- **Pay Run Reports** — available reports and actions vary by configuration.

---

## Data Flow

**Timesheet** (clocks + approval) → **PDS** (aggregated by pay period) → **Pay Runs** (export to payroll)

---

## GP Level vs Parent/Enterprise Level

### GP Level (comparison)

- **Access:** My locations page → Pay runs button (top action bar)
- **Navigation:** Direct button click from My locations page
- **Scope:** Single GP/brand only
- **URL:** `/access-portal/pay-runs/`
- **Use case:** Managing pay runs for a specific GP/brand with multiple child locations
- **Left sidebar:** Shows "PayRun" button

### Parent/Enterprise Level (comparison)

- **Access:** Workforce Management → Timekeeping → Pay runs
- **Navigation:** Via shell menu (same as PDS, Timesheet)
- **Scope:** Enterprise/parent location level (may include child locations)
- **URL:** `/clock-time/pay-runs`
- **Use case:** Managing pay runs for an enterprise/parent location
- **Left sidebar:** Shows location name button (e.g., "test 26")

**Key Difference:** GP level is accessed via a dedicated button in the Access Portal, while Parent/Enterprise level is accessed through the standard Workforce Management menu like other timekeeping features.

---

## Related

| Resource | Notes |
| --- | --- |
| [Pay Runs README](./README.md) | Folder index |
| [PDS](../pds/PDS.md) | Pay Data Sheet — upstream data source |
| [Timesheet](../timesheet/Timesheet.md) | Timesheet approval — data origin |
| [Harri navigation](../navigation/harri-employer-navigation.md) | Brand switching, menu navigation |


---

## Automation hints

| Topic | Hint |
| --- | --- |
| **Page load** | Wait for the pay periods table row or "No results found" text — table renders after an async fetch, not on DOM ready. |
| **Year filter** | Table reloads in-place when the year dropdown changes — no full navigation; wait for table content to update before asserting. |
| **Export modal** | Wait for modal heading before interacting. Export button `disabled` until at least one location checkbox is checked. |
| **Finalize** | Confirmation modal heading is **"Finalize Pay Run"**. Button is **"Finalize and Send"** — distinct from plain **"Finalize"** on the row. |


