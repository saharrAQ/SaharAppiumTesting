# Punch view — business days and editing

Punch Management shows clock activity in a **business-day** (BD) context. Treat **business day** as the configured operating day for the location (not always the same as calendar midnight–midnight).

---

## What appears on the grid

| Scope | Shown on punch view |
| --- | --- |
| **Current business day** | Shifts (and related punch data) for the **current BD** |
| **Previous business day(s)** | Shifts from **prior** business days are also visible (for context / comparison) |

So the view is not limited to a single day in isolation: you see **today’s BD** together with **previous BD** shifts.

---

## What you can edit

- **Editable:** Shifts that belong to the **current business day** only.
- **Not editable:** Shifts that fall on **previous** business days — those rows are visible but **cannot** be edited from this screen. On Punch Management, the per-row edit control (e.g. pencil) is typically **`disabled`** for prior-BD rows rather than hidden.

Automation and tests should assert edit actions (inline edit, corrections, or whatever the product exposes) only against **current BD** data; attempting to change historical BD rows should not succeed or controls should be absent/disabled.

---

## Prerequisites for Punch checks (tests & automation)

| Goal | What to do upstream |
| --- | --- |
| **See or assert a scheduled shift** on Punch, or **work through errors** that depend on schedule being live for employees/downstream | **Publish** the relevant shift(s) from **Schedule** (e.g. primary toolbar **Publish** / **Publish week** when not yet published, **Save & Publish** on the shift dialog, or per-shift **Publish**—match the scope your case needs). Shifts that stay **unpublished** may not show or may not behave as expected on Punch. |
| **See or assert an unscheduled** row on Punch | Add an **unscheduled clock** from **Timesheet** (**+ Add Timecard**). That path is what surfaces as **Unscheduled** on Punch—not Schedule alone. |

**References:** [Schedule publish](../scheduling/schedule-views.md#schedule-publish) · [Shift management](../scheduling/shift-management.md) (**Save** vs **Save & Publish**) · [Timesheet — Add timecard](../timesheet/Timesheet.md#add-timecard).

---

## Edit punch modal (current BD)

Opening a **current BD** row via the row **edit** control (pencil) opens a dialog titled **Edit punch**.

| Area | What you see |
| --- | --- |
| **Chrome** | Heading **Edit punch** · **Close** (×) · footer **Cancel** · **Save** |
| **Header** | Employee **initials** (avatar), **name**, **position** (labels may vary by layout) |
| **Unscheduled** | **Unscheduled** appears in the header strip (no separate “Scheduled in/out” block) |
| **Scheduled** | **Scheduled in/out** label plus the **scheduled** time range (read-only context above the clock fields) |
| **Clock in / Clock out** | `hh:mm` time fields; **enablement depends on shift/punch state** (e.g. **Clock out** may be **disabled** when there is no valid clock-out to edit, such as a **Missed** line with no actuals) |
| **Missed a shift?** | Checkbox may appear on **scheduled** rows; it can be **disabled** when the product does not allow changing that flag here |
| **Breaks** | **Allowed breaks** — when none, copy such as **There are no allowed breaks.** · **Additional breaks** with **+ Add** (enablement can follow whether the punch is editable) |
| **Note (Optional)** | Textarea, placeholder **Add an internal note...** |
| **Reason** | **Select reason** (combobox / dropdown; may be required before **Save** depending on policy) |

Treat clock-field and **Add** break enablement as **stateful**: assert against the row’s **Scheduled / Missed / Unscheduled** context, not a single fixed pattern.

### Clock in/out validation (brand current time)

When saving **Edit punch**, clock **in** and **out** are validated against **current time in the brand (location) timezone**—the business clock for the brand—not the tester’s **browser** or **OS** timezone.

- **Rule:** Entered times must **not** be **after** **now** for that brand on the **relevant business day** (same idea for both clock in and clock out where both are editable).
- **On-screen cue:** **Last update at [time], Refresh to update** on Punch Management is a useful anchor for **brand-side** “now” when choosing times in manual or automated tests (it is not a guarantee of the exact validation instant, but aligns with brand time, not local browser time).
- **Typical errors:** **Clock in time can't be in the future.** · **Clock out time can't be in the future.** — shown when a value is treated as **after** brand **now** (or is parsed in a way that violates the rule).
- **Ordering:** Clock **out** must be **after** clock **in**; bad ordering can produce validation or save failures alongside the “future” checks.

**Implication for tests:** Assert outcomes using **brand** time expectations; do not assume **Date**/`new Date()` in the automation runtime matches the brand clock.

---

## Unscheduled shift (product meaning)

In Harri, an **unscheduled shift** refers to a **clock** that was **created from Timesheet** (e.g. via **Add Timecard** / timecard flows that originate on Timesheet), as opposed to clocks that only exist through other paths.

Do **not** equate “unscheduled shift” with “clock times that don’t match the schedule on Punch Management” unless a test case explicitly defines it that way—use the Timesheet-originated definition above for terminology alignment.

**Where to create / see upstream flow:** [Timesheet — Add Timecard](../timesheet/Timesheet.md) (timecard creation, clock in/out, approval pipeline).

---

## Automation hints

- **Edit punch — `hh:mm` fields:** If **typing** a time into the clock fields triggers **Clock … can't be in the future** while times **before** brand “now” should be valid, prefer setting the value with the **time picker** (dropdown list) for that field so the control receives the format the validator expects. Raw keyboard input can be valid for users but brittle for automation depending on parsing and blur order.

---

## Related

- Shell entry: [Harri navigation — Punch management](../navigation/harri-employer-navigation.md) (`/punch-management`).
- Downstream: [Timesheet](../timesheet/Timesheet.md) for timecard approval and errors after punches flow through.
