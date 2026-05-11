# Create Employee — API reference

API reference for the create-employee endpoint. Covers the API shape, payload attribute resolution rules (STATIC/DYNAMIC/AUTO), pay-type differences, and field notes.

**Default for employee setup:** Use this endpoint whenever a test needs a **new** employee **unless** the test **explicitly** validates the **CoreHR → Add New Employee** wizard or hire modal—in that case follow the UI flow in [create employee (CoreHR)](./create-employee.md). Scheduling, timesheet, labour, Team Live, and similar scenarios should use this API path by default (see [Core HR README — Default: API vs CoreHR hire wizard](./README.md#default-api-vs-corehr-hire-wizard)).

## Endpoint

```http
POST $HARRI_API_URL/team/api/v1/teamlive/brands/{brandId}/users
```

`HARRI_API_URL` comes from the `.env` file (see `.env.example`).

---

## Payload attributes

Field resolution rules for building the request body. Value Nature definitions (STATIC/DYNAMIC/AUTO) are in [`harri-api/SKILL.md`](../../../.cursor/skills/harri/api/harri-api/SKILL.md).

| Attribute | Value Nature | STATIC Value Options | DYNAMIC Value Source | AUTO Value Format | Note |
| --- | --- | --- | --- | --- | --- |
| `first_name` | **AUTO** | — | — | any random name | Required |
| `last_name` | **AUTO** | — | — | any random name | Required |
| `birth_date` | AUTO | — | — | today − rand(19–40) yrs; minor: today − rand(16–18) yrs | Override if test specifies |
| `email` | AUTO | — | — | `test.{rand4}@testharri.com` | Override if test specifies |
| `pay_type.type` | STATIC | `HOURLY` / `SALARIED` / `WEIGHTED_SHIFT` | test case (default: `HOURLY`) | — | |
| `pay_type.cross_location_edit_mode` | STATIC | `FIXED` / `FLEXIBLE` / `null` | — | — | HOURLY→`FIXED`; SALARIED/WEIGHTED_SHIFT→`null` |
| `position.code` | STATIC | `bartender` (default) | test case | — | Any valid position code |
| `position.pay_rate.rate` | AUTO | — | — | HOURLY: rand 12–25; SALARIED/WEIGHTED_SHIFT: rand 30000–70000 | Override if test specifies |
| `position.tipped.is_tipped` | STATIC | `false` / `true` | test case (default: `false`) | — | Must match `is_tipped.value` |
| `is_tipped.value` | STATIC | `false` / `true` | test case (default: `false`) | — | Must match `position.tipped.is_tipped` |
| `hire_date` | AUTO | — | — | yesterday (`today − 1 day`) | Override if test specifies |
| `effective_date` | AUTO | — | — | same as `hire_date` | Override if test specifies |
| `max_weekly_hours.value` | STATIC | `40` (default) | test case | — | |
| `is_scheduling_member.value` | STATIC | `true` / `false` | test case (default: `true`) | — | |
| `schedulable` | STATIC | `REGULAR` | — | — | Always `REGULAR` for standard employees |
| `shifts_per_week` | STATIC | `5` (default) | test case | — | **WEIGHTED_SHIFT only** |
| `brandId` (URL param) | DYNAMIC | — | brand context / env | — | From `HARRI_DEFAULT_BRAND` |

---

## Pay type field differences

Each pay type requires different payload fields.

### HOURLY

```json
{
  "pay_type": { "type": "HOURLY", "cross_location_edit_mode": "FIXED" },
  "position": {
    "code": "bartender",
    "tipped": { "is_tipped": false },
    "pay_rate": { "rate": 15 }
  },
  "is_tipped": { "name": "No", "value": false }
}
```

### SALARIED

No `cross_location_edit_mode`. Annual salary in `pay_rate.rate`.

```json
{
  "pay_type": { "type": "SALARIED", "cross_location_edit_mode": null },
  "position": {
    "code": "bartender",
    "tipped": { "is_tipped": false },
    "pay_rate": { "rate": 55000 }
  },
  "is_tipped": { "name": "No", "value": false }
}
```

### WEIGHTED_SHIFT (Shift Based)

No `cross_location_edit_mode`. Requires `shifts_per_week` (Contracted Shifts) — unique to this type.

```json
{
  "pay_type": { "type": "WEIGHTED_SHIFT", "cross_location_edit_mode": null },
  "shifts_per_week": 5,
  "position": {
    "code": "bartender",
    "tipped": { "is_tipped": false },
    "pay_rate": { "rate": 30000 }
  },
  "is_tipped": { "name": "No", "value": false }
}
```

---

## Common fields (all pay types)

```json
{
  "first_name": "string",
  "last_name": "string",
  "birth_date": "YYYY-MM-DD",
  "email": "string",
  "is_scheduling_member": { "value": true },
  "schedulable": "REGULAR",
  "hire_date": "YYYY-MM-DD",
  "effective_date": "YYYY-MM-DD",
  "max_weekly_hours": {
    "value": 40,
    "start_date": "YYYY-MM-DD",
    "working_pattern": { "days_count": null, "working_pattern_days": [] }
  }
}
```

## pay_type combinations

| `type` | `cross_location_edit_mode` |
| --- | --- |
| `HOURLY` | `FIXED` (default) |
| `HOURLY` | `FLEXIBLE` (explicit only) |
| `SALARIED` | `null` |
| `WEIGHTED_SHIFT` | `null` |

---

## Field notes

| Field | Notes |
| --- | --- |
| `email` | At least one of `email` / `phone` required |
| `position.code` | Position code (e.g. `"bartender"`) — looked up from positions API if needed |
| `effective_date` | "Payment Effective Date" in UI; defaults to `hire_date` |
| `schedulable` | Always `"REGULAR"` for standard employees |
| `position.pay_rate.rate` | Hourly rate for HOURLY; annual salary for SALARIED/WEIGHTED_SHIFT |
| `shifts_per_week` | **WEIGHTED_SHIFT only** — Contracted Shifts per week |

---

## Success

HTTP 200 — response body contains the created user object. Typical fields include **`data.harri_id`** (internal Harri user id) and **`data.id`** (team/brand-scoped user id used in routes such as CoreHR `user_id` query params). **Do not** assume they are the same number.

**Team Live login (known password):** For [light_signup (Team Live password) — API](./light-signup-team-live-password-api.md), pass **`data.harri_id`** from this response as the JSON **`user_id`**. Using **`data.id`** there typically yields **User not found** from the gateway.

---

## Skill

Use the generic Harri API skill for token extraction and fetch pattern:
[`.cursor/skills/harri/api/harri-api/SKILL.md`](../../../.cursor/skills/harri/api/harri-api/SKILL.md)
