# Team Hub (Harri Hub) — automation knowledge

This doc captures how **Team Hub** (`com.harri.hub`) behaves on a **Pixel Tablet** (`emulator-5556`) for **Appium + UiAutomator2 + WebdriverIO**, and how to stabilize scripts and MCP-driven flows.

_Last refreshed from a live `uiautomator dump` on **`emulator-5554`** (May 10, 2026), resolution **2560×1600**._

---

## 1. App identity

| Item | Value |
|------|--------|
| **Package** | `com.harri.hub` |
| **LAUNCHER activity** | `com.harri.hub/.launcher.compose.splash.SplashScreenActivity` |
| **Observed after load** | Often `com.harri.hub/.start.compose.StartActivity` (clock / shift home) |
| **Tablet model (sample)** | `sdk_gtablet_x86_64` / Pixel Tablet, 2560×1600 |

Cold start may show an **“Update Available”** dialog with **`Later`** and resource id **`com.harri.hub:id/laterButton`**.

---

## 2. Tech stack impact (Compose)

Team Hub uses **Jetpack Compose** in places. In the accessibility tree this often means:

- Control text may appear on **`TextView`** (or generic nodes), **not** always `android.widget.Button`.
- Prefer selectors in this order for primary actions:
  1. **`text + clickable(true)`** (`UiSelector`)
  2. **XPath** (`//android.widget.TextView[@text="…"]` / `Button`)
  3. Plain **text** match (can be ambiguous if duplicated)
  4. **`Button` + text** last (often misses on Compose surfaces)

Empty-state strings often use a **Unicode apostrophe** in **`There's`** (**`'`** vs **`’`** U+2019). Prefer **`textContains("There")`** / XPath **`contains(@text,'There')`** so matchers do not depend on punctuation encoding.

Do **not** use `UiSelector.password(true)` — it is **invalid** on recent UiAutomator stacks; use **XPath** `@password="true"` or **PIN keypad taps**.

---

## 3. Screen text inventory (sample dashboard dump)

Strings seen on the clock-in / home surface (not exhaustive):

- Navigation / sections: `Breaks`, `Compliance`, `Shift Start`, `Shift End`, `On Shift`, …
- Status copy: `Late`, `Missed`, `There's no break times to display`, …
- **Primary CTA:** `Start`

Employee list content is **tenant + schedule dependent**. Scripts should use **`scrollIntoView`** or scroll search for the target name.

Resource ids exposed in-tree were sparse aside from **`com.harri.hub:id/action_bar_root`** — **do not rely on stable resource ids** for Compose-heavy rows unless the app team adds **`testTags` / semantics** wired to accessibility.

---

## 4. Recommended flow (tablet)

### Canonical emulator flow (clock-in)

1. **Open Team Hub** (`com.harri.hub`).
2. **Tap Start** (or **Shift Start**).
3. **Tap the employee row**; **PIN modal** opens.
4. **Enter PIN** on keypad (or secure `EditText`).
5. **Tap Start scheduled shift** (exact label may vary).

Implemented in **`tests/teamhub-scheduled-shift.test.js`** (`npm run test:teamhub-shift`).

Additional scripts: **`teamhub-login`**, **`teamhub-paid-time-location`**.

---

## 5. Capabilities snippet (WebdriverIO / Appium)

```javascript
capabilities: {
  platformName: 'Android',
  'appium:automationName': 'UiAutomator2',
  'appium:udid': 'emulator-5556',
  'appium:noReset': true,
  'appium:appPackage': 'com.harri.hub',
  'appium:appActivity': '.launcher.compose.splash.SplashScreenActivity',
}
```

**Host machine:** Appium server process needs **`ANDROID_HOME`** / **`ANDROID_SDK_ROOT`**.

---

## 6. `uiautomator dump` (local truth)

```powershell
adb -s emulator-5556 shell am start -n com.harri.hub/.launcher.compose.splash.SplashScreenActivity
adb -s emulator-5556 shell uiautomator dump /sdcard/th_dump.xml
adb -s emulator-5556 pull /sdcard/th_dump.xml .
```

---

## 7. MCP (Appium Harri MCP)

Harri MCP server: **`mcps/user-appium/index.js`** (`npm run mcp`). Team Hub locator nuance stays in **skills + this doc** unless resources stabilize.

Screenshots captured via MCP lands under **`test-cases/screenshots/appium-mcp/`**.

---

## 8. Common failures & fixes

| Symptom | Likely cause | Mitigation |
|--------|----------------|-------------|
| **`instrumentation process is not running`** | UA2 crashed | Restart Appium; `force-stop com.harri.hub`; reboot emulator if persistent |
| Cannot find **`Start`** | Hydration / wording | XPath `contains`; try **Shift Start** |
| Invalid **password UiSelector** | API removed | XPath `[@password='true']` |
| Spinner on **Select location** | Async list | Extend waits before scrolling for rows |

---

## 9. Run command examples

```powershell
cd "<repo-root>"
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
$env:ANDROID_SDK_ROOT = $env:ANDROID_HOME
# optional: $env:ANDROID_UDID = "emulator-5556"
npm run test:teamhub-shift
```

Regression PNGs historically under **`screenshots/`** (`teamhub-scheduled-shift.png`, etc.).

---

## 10. Live home / clock hierarchy (authenticated tablet)

From **`uiautomator dump`** on **`emulator-5554`**, **2560×1600**, Team Hub foreground kiosk home (May 10, 2026). Tenant strings vary; sample values below are illustrative.

### Header row

| Observation | Automation hint |
|-------------|----------------|
| Location line appeared as **one** **`TextView`**: e.g. **`CA location [Paid time]`** | Use **`textContains("Paid time")`**, **`contains(@text,'CA')`**, or exact match for your kiosk label. Not always split into separate “CA” + “[Paid time]” nodes. |
| Clock / date as separate **`TextView`**s (e.g. time + `Sun, May 10, 2026`) | Ok to assert schedule context after navigation. |

Icon buttons in the top strip are often **`clickable`** **`android.view.View`** with **`NAF="true"`**, little or no `content-desc` — avoid unless you have stable bounds or a newer dump with semantics.

**`Start`**: primary CTA is typically a **`clickable`** parent **`View`** enclosing **`TextView`** **`Start`** and an inner **`Button`** that may not itself be the best tap target—prefer the parent region or **`text("Start").clickable(true)`** patterns from existing tests.

### Tab strip (below header)

Clickable tabs with visible labels on **`TextView`** children:

| Tab label | Notes |
|-----------|--------|
| **`Home`** | Was **`selected="true"`** on sample (dashboard). |
| **`On Shift`** | Section switch |
| **`Late`** | Section switch |
| **`Missed`** | Section switch |
| **`Breaks`** | Same wording as the **Breaks** dashboard card title — disambiguate using ancestor tab **`bounds`** vs card column if both match. |

XPath pattern: **`//android.widget.TextView[@text="Late"]/../..`** or **`ancestor::*[@clickable="true"][1]`** when tapping tabs.

### Dashboard columns

Section titles on **`TextView`**: **`Shift Start`**, **`Breaks`**, **`Shift End`**, **`Compliance`**.

Numeric badge **`0`** appears in small nested **`View`** chips.

Empty copy (watch apostrophe encoding):

- **`There's no shift start time to display.`**
- **`There's no break times to display`**
- **`There's no shift end time to display.`**
- **`There's no compliance breach time to display`**

Outer content region **`scrollable="true"`** **`View`** with per-column **`ScrollView`** — keep **`UiScrollable.scrollIntoView`** / swipe fallbacks for populated tenants.

### IDs still worth knowing

- **`com.harri.hub:id/action_bar_root`**
- Compose root: **`androidx.compose.ui.platform.ComposeView`** → generic **`android.view.View`** children dominate.

Re-run §6 dump commands after UI updates; do not commit raw **`_th_dump*.xml`** dumps to git (see `.gitignore`).
