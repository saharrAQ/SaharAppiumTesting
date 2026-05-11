# Core HR

Core HR module on Harri: people list (directory, filters), **[employee profile](./employee-profile.md)** for **single-employee** edits, and **bulk Actions** on the list when updating **selected** employees at once.

**Shell brand:** On CoreHR, the top-left brand often shows **–** until you pick a location. For reliable jumps to Schedule or other apps, **select the brand in the brand switcher first**, then use the navigation menu — see [Harri navigation](../navigation/harri-employer-navigation.md) (*CoreHR and shell brand*).

## Default: API vs CoreHR hire wizard

For **tests and automation**, **create employees with the API** ([create employee — API](./create-employee-api.md)) **by default**. It avoids the multi-step hire modal, returns **`data.harri_id`** for [light_signup](./light-signup-team-live-password-api.md), and satisfies scheduling/WFM prerequisites with less UI churn.

**Use the CoreHR UI wizard** ([create employee](./create-employee.md)) **only when the test case is about** exercising **Add New Employee** itself (wizard steps, validation, hiring-location gate, labels, or other hire-modal behavior). For Schedule, Timesheet, Team Live, PDS, shift trade, and other flows that merely **need a person**, use the API.

## Guides

- **[People list view](./corehr-view.md)** — Segments (**All Employees** / **Admins** / **Draft Profiles**), [Locations filter](./corehr-view.md#locations-filter), toolbar filters, grid, and **Actions** (**bulk** flows: skills, wages, termination, permanent availability, home/shared/unshare).
- **[Employee profile](./employee-profile.md)** — **Single-employee** details and updates (tabs, gear menu, wages, etc.). Leave/absence content: **`tab=absences`** → UK **Holiday** or Ireland **Annual leave** sub-tab — see [Holiday (Absences sub-tab)](./employee-profile.md#holiday-absences-sub-tab). Account plans: [holiday-absence-settings](../attendance/holiday-absence-settings.md).
- **[Create employee — API](./create-employee-api.md)** — **Default** for new employees in most tests.
- **[Create employee](./create-employee.md)** — **CoreHR hire wizard only** when the scenario targets **Add New Employee** (modal steps, validation, UX). Full flow: hiring location, Basic Info, Employment Info, Payroll, **Create**. For automation test data conventions, see [Test data](./create-employee.md#test-data-for-agents-and-automation) (**email**, names, **contact** rules).
- **[light_signup (Team Live password) — API](./light-signup-team-live-password-api.md)** — After create (UI or API), **two** calls: Cognito `client_credentials` → `POST $HARRI_API_URL/core/api/v1/resource/light_signup` so the employee can log in to Team Live. Use **`data.harri_id`** from the create-user API response as `user_id` — not **`data.id`** or the CoreHR profile URL `user_id` alone.

## Topic table (people list)

Detailed UI and prerequisites live in **[corehr-view](./corehr-view.md)**. Use this table to pick a section.

| Topic | Doc |
| --- | --- |
| Segments (**All Employees**, **Admins**, **Draft Profiles**); [list header](./corehr-view.md#list-header) | [corehr-view](./corehr-view.md) |
| [Filters and toolbar](./corehr-view.md#filters-and-toolbar); **Actions** — **bulk** only (enabled when rows selected); list vs tile | [corehr-view](./corehr-view.md) |
| [Grid (list view)](./corehr-view.md#grid-list-view); links to profile | [corehr-view](./corehr-view.md) |
| [Locations filter](./corehr-view.md#locations-filter) — segments **All · Home · Shared** | [corehr-view](./corehr-view.md) |
| [Update Station Skills](./corehr-view.md#update-station-skills) (`view=JOB_SKILLS`) | [corehr-view](./corehr-view.md) |
| [Update Wages & Positions](./corehr-view.md#update-wages--positions) — pay-type filter prerequisite; `view=WAGES_AND_POSITIONS` | [corehr-view](./corehr-view.md) |
| [Manage termination](./corehr-view.md#manage-termination) — optional location context; `view=TERMINATE_EMPLOYEES` | [corehr-view](./corehr-view.md) |
| [Update Permanent Availability](./corehr-view.md#update-permanent-availability) — bulk from CoreHR; grid matches [Requests → Availability](../attendance/requests-management.md#availability); `view=UPDATE_AVAILABILITY` | [corehr-view](./corehr-view.md) and [requests-management](../attendance/requests-management.md) (grid detail) |
| [Update home location](./corehr-view.md#update-home-location); [Update Shared Locations](./corehr-view.md#update-shared-locations); [Unshare Locations](./corehr-view.md#unshare-locations) — **Home** vs **Shared** filter rules | [corehr-view](./corehr-view.md) |

## Routing (headlines → file)

### [People list](./corehr-view.md)

- [Bulk vs single employee](./corehr-view.md#bulk-vs-single-employee) — **Actions** = bulk; **profile** = one person
- [List header](./corehr-view.md#list-header) — All Employees · Admins · Draft Profiles
- [Filters and toolbar](./corehr-view.md#filters-and-toolbar) — Search, status, **Locations** (opens panel), **Actions** (bulk; links to sections below)
- [Grid](./corehr-view.md#grid-list-view)
- [Locations filter](./corehr-view.md#locations-filter) — All · Home · Shared; search; expand vs checkbox
- [Update Station Skills](./corehr-view.md#update-station-skills)
- [Update Wages & Positions](./corehr-view.md#update-wages--positions)
- [Manage termination](./corehr-view.md#manage-termination)
- [Update Permanent Availability](./corehr-view.md#update-permanent-availability)
- [Update home location](./corehr-view.md#update-home-location)
- [Update Shared Locations](./corehr-view.md#update-shared-locations)
- [Unshare Locations](./corehr-view.md#unshare-locations)

### [Employee profile](./employee-profile.md)

- [Layout (above the tabs)](./employee-profile.md#layout-above-the-tabs)
- [Profile header settings (gear)](./employee-profile.md#profile-header-settings-gear) — Manage Termination · Update Home Location · Update Shared Locations · Resend Activation Link · Employment History · Profile Edits History
- [Profile tabs](./employee-profile.md#profile-tabs-left-to-right) — Personal Info · Employment Info · Wages · Payroll & Taxes · Documents (optional) · leave/absence (`tab=absences`; shell label varies)
- [Holiday (Absences sub-tab)](./employee-profile.md#holiday-absences-sub-tab) — Assign holiday plan, **Edit Holiday Plan**, balances (**UK**); Ireland: **Annual leave** sub-tab (same ideas, annual-leave wording)

### [Create employee — API](./create-employee-api.md) (default for prerequisite employees)
### [Create employee](./create-employee.md) (hire wizard — use when **Add New Employee** is what the test validates)

- [Open the wizard](./create-employee.md#1-open-the-wizard) · [Hiring location](./create-employee.md#2-hiring-location-gate-before-the-steps)
- [Basic Info](./create-employee.md#3-step-1--basic-info) · [Employment Info](./create-employee.md#4-step-2--employment-info) · [Payroll](./create-employee.md#5-step-3--payroll)
- [Submit and outcome](./create-employee.md#6-submit-and-outcome) · [Automation notes](./create-employee.md#7-automation-notes-playwright-mcp)
- Team Live password after hire: [light_signup — API](./light-signup-team-live-password-api.md) (separate from [create employee — API](./create-employee-api.md))

