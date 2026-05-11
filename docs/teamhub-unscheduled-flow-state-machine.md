# Team Hub Unscheduled Flow — State Machine (MCP Executable)

This removes guessing, text-based waits, and UI ambiguity.

It defines:

* **States**
* **Transitions**
* **Hard success conditions**

---

# State machine design

```text
START
 ↓
APP_LAUNCHED
 ↓
START_SCREEN_VISIBLE
 ↓
EMPLOYEE_LIST_VISIBLE
 ↓
EMPLOYEE_SELECTED
 ↓
PIN_MODAL_VISIBLE
 ↓
PIN_ENTERED
 ↓
POST_PIN_VERIFIED
 ↓
UNSCHEDULE_OPTION_VISIBLE
 ↓
UNSCHEDULE_SELECTED
 ↓
SHIFT_STARTED
 ↓
SUCCESS_CONFIRMED
```

---

# MCP execution flow (deterministic)

## STATE 1 — APP_LAUNCHED

### Action

```text
launch_app(com.harri.hub)
```

### Success condition

* package == `com.harri.hub`
* activity != launcher

---

## STATE 2 — START_SCREEN_VISIBLE

### Action

```text
wait_for_element("Start button")
tap("Start")
```

### Success condition

* employee list container exists

---

## STATE 3 — EMPLOYEE_LIST_VISIBLE

### Action

```text
wait_for_element("employee list")
tap("Barbara Murray")
```

### Success condition

* PIN modal detected

---

## STATE 4 — PIN_MODAL_VISIBLE

### Action (strict keyboard mode)

```text
wait_for_element("PIN keypad")

enter_pin_keypad("1234")
```

### Success condition (important)

Do **not** use “modal disappears”.

Instead:

* PIN input state changes **or**
* Submit button becomes active **or**
* Employee screen activity changes **or**
* PIN field is no longer focused

---

## STATE 5 — PIN_ENTERED → POST_PIN_VERIFIED

### Action

```text
tap("Submit")  (if required)
activate_app(com.harri.hub)
wait_for_activity_change()
```

### Success condition (critical fix)

**Any one** of:

* activity != PIN screen
* employee shift screen visible
* “Start Unscheduled Shift” button exists

---

## STATE 6 — UNSCHEDULE_OPTION_VISIBLE

### Action

```text
wait_for_element("Start Unscheduled Shift")
tap("Start Unscheduled Shift")
```

### Success condition

* Unscheduled confirmation screen **or** shift screen appears

---

## STATE 7 — SHIFT_STARTED

### Action

```text
wait_for_element("Unscheduled")
tap("Unscheduled")
```

### Success condition

* shift timer **or** active shift UI exists

---

## STATE 8 — SUCCESS_CONFIRMED (final state)

### Action

```text
assert_any([
  "Enjoy your shift",
  "Shift timer visible",
  "Active shift container exists"
])
```

---

# Critical design rules (fixes known bugs)

## Never rely on

* “PIN modal disappeared”
* “text exists in page source” (alone)
* “wait for specific UI text only” (without activity/package anchors)

---

## Always use

### 1. State checks

```text
activity
package
screen anchors
```

### 2. Multi-signal validation

Success = **any** of:

* UI element exists
* activity changed
* shift container visible

### 3. Forward progression only

Each state **must** confirm:

> “We are now on the next screen.”

Not:

> “The previous screen is gone.”

---

# MCP tool shape (deterministic layer)

To make this fully deterministic, the MCP can expose tools aligned to:

```json
{
  "launch_app": {},
  "tap": { "target": "" },
  "wait_for_element": { "target": "" },
  "get_activity": {},
  "get_package": {},
  "enter_pin_keypad": { "value": "1234" },
  "assert_any": { "targets": [] },
  "activate_app": { "package": "com.harri.hub" }
}
```

*(Actual schemas live in `AppiumAgentic/mcps/user-appium/index.js` — extend there if implementing this model.)*

---

# Final flow (agent execution order)

```text
1. launch_app
2. wait Start screen
3. tap Start
4. tap Barbara Murray
5. enter_pin_keypad(1234)
6. activate_app(com.harri.hub)
7. wait Start Unscheduled Shift
8. tap Start Unscheduled Shift
9. tap Unscheduled
10. assert SUCCESS_CONDITIONS
```

---

# Why this addresses current failures

Previous issues came from:

* **UI guessing** — “is modal gone?”, “is text visible?”
* **Race conditions** — launcher hijack, PIN delay, async transitions

This model instead:

* enforces **state confirmation**
* uses **activity + UI hybrid signals**
* avoids fragile text-only waits
* makes each step verify **“we are here now”**

---

# Optional next upgrade

A **self-healing MCP executor** could:

* auto-retry failed transitions
* detect launcher hijack
* recover session after PIN / UA2 faults
* re-sync state automatically

That is a separate implementation pass on top of this spec.

---

## Related docs and code

| Doc | Path |
|-----|------|
| Failure analysis | [teamhub-unscheduled-flow-failure-analysis.md](./teamhub-unscheduled-flow-failure-analysis.md) |
| Unscheduled test | `tests/teamhub-unscheduled-shift.test.js` |
| Appium MCP | `AppiumAgentic/mcps/user-appium/index.js` |
| PIN helpers | `AppiumAgentic/utils/teamhub-pin-entry.js` |
| Shift flow helpers | `AppiumAgentic/utils/teamhub-unscheduled-shift-flow.js` |
