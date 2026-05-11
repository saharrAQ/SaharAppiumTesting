# Test cases executed — Barbara Murray (Team Hub → Punch)

This document records **test cases and testing steps** used when exercising **Barbara Murray**: **Team Hub (kiosk)** and **DVW Punch Management**. It does not claim full regression coverage of Harri.

---

## Master checklist — all testing steps followed (Barbara Murray)

Use this as the **ordered playbook** Manually or when driving **adb** / **Appium** / **Playwright MCP**.

### Part 1 — Team Hub (kiosk)

1. **Launch** Team Hub: `com.harri.hub` → `SplashScreenActivity` (adb `am start` or Appium `launch_app`).
2. **Foreground:** Confirm TH is up (not Android launcher); optionally assert `com.harri.hub` via `dumpsys` / `getCurrentPackage`.
3. **Update dialog:** If an **Update / store** sheet appears, tap **Later** (not **Update**).
4. **Start:** From TH home / clock surface, tap **Start** (prefer the full **Start** chip bounds over the tiny label when using coordinate taps).
5. **Roster:** Wait until the employee grid loads; **scroll** horizontally/vertically if **Barbara Murray** is off-screen.
6. **Select employee:** Tap **Barbara Murray**.
7. **PIN:** When the keypad appears, enter **1234** by tapping keys **1 → 2 → 3 → 4** on **clickable** keypad cells (not only the digit `TextView`).
8. **Post-PIN:** Confirm authentication succeeded — expect unscheduled CTA, welcome/summary, or **on-shift** / **Clock out** style UI (Compose may hide some strings from `uiautomator`).
9. **Start unscheduled (if needed):** If **Start unscheduled shift** is shown, scroll until visible, then tap; then tap shift type **Unscheduled**.  
   - **Shortcut:** If the dump already shows **Clock out** and no **Start unscheduled shift**, employee may already be on shift — **skip** starting a new unscheduled shift to avoid duplicate/conflicting flows.
10. **Active shift (kiosk):** Validate at least one signal where possible: **Enjoy your shift**, **On shift**, shift timer / elapsed language, or **Clock out** available.
11. **Stay in TH:** Throughout, confirm the app does not drop to the launcher (repeat foreground checks during long flows).
12. **Clock out (when requested):** Tap **Clock out**; if **meal / rest / attestation** questionnaires appear, answer **Yes** / proceed (**Continue** / **Confirm** / **Submit**) until the flow completes.  
   - **Automation note:** Attestation labels are often **Compose**-heavy; if adb cannot see `text="Yes"`, capture a fresh `uiautomator` dump on that screen and extend locators (or complete attestations manually).

### Part 2 — Employer (DVW Punch)

13. **Open** `https://dvw.harridev.com` → **Login** → `/user/login` (reCAPTCHA may delay **Log in**).
14. **Sign in** as `sahar@breaks2.qa` with the password from `.env` / `.env.example` (never commit secrets).
15. **Location:** Switch to **CA location [Paid time]** (brand picker → **All** if needed → select row).
16. **Punch Management:** Open **`/punch-management`** (or menu: **Workforce Management** → **Punch management**).
17. **Find Barbara:** Locate **Barbara Murray** on the grid for the target **business day**; confirm **Unscheduled** / **On shift** (or equivalent) matches the TH session.
18. **Edit punch (optional test):** Open **Edit punch** (pencil); set **Clock in** via `__clock-in-time-picker` (e.g. **2:00 pm**); **Save**.
19. **Validate save:** Grid shows updated **Clock in/out** time; employee remains logically **on shift** until clock-out completes on TH or punch rules say otherwise.

---

**Environments**

| Area | Environment |
| --- | --- |
| Team Hub (tablet) | `com.harri.hub` on **emulator-5554** (adb + uiautomator; optional Appium `npm run test:teamhub-unscheduled`) |
| Employer web | **DVW** — `https://dvw.harridev.com` (Playwright MCP — `user-Playwright-secondary`) |

**Test data (as used in runs)**

| Item | Value |
| --- | --- |
| Employer login | `sahar@breaks2.qa` (password per `.env` / `.env.example` — not documented here) |
| Location / brand | **CA location [Paid time]** |
| Kiosk employee | **Barbara Murray** |
| Kiosk PIN | **1234** |

**Automation assets**

| Asset | Purpose |
| --- | --- |
| `tests/teamhub-unscheduled-shift.test.js` | WebdriverIO / Appium: TH unscheduled flow + multi-signal final assert |
| `scripts/teamhub-unscheduled-adb-once.ps1` | **adb:** Start → **Barbara Murray** → PIN → unscheduled CTAs (fixed employee) |
| `scripts/teamhub-unscheduled-adb-employee.ps1` | **adb:** Same unscheduled path with `-EmployeeName` (e.g. Donna or Barbara) + foreground checks |
| `scripts/teamhub-barbara-clockin-clockout-adb.ps1` | **adb:** Barbara **clock-in path** (skips unscheduled if already on shift) → **Clock out** → attestation tap loop (**Yes** / **Continue** / …); extend locators if Compose hides labels |
| Playwright MCP (`user-Playwright-secondary`) | Browser: DVW login → brand → **Punch Management** → **Edit punch** → Save |

---

## A. Team Hub (kiosk) — unscheduled shift journey

### TC-TH-01 — Launch Team Hub in foreground

| Field | Description |
| --- | --- |
| **Preconditions** | Android emulator/device online; Team Hub installed. |
| **Steps** | 1. `am start -n com.harri.hub/.launcher.compose.splash.SplashScreenActivity` *or* Appium `launch_app` with `com.harri.hub`. |
| **Expected** | Package/activity is Team Hub (not launcher). |
| **Executed** | Yes (adb + optional Appium session). |

### TC-TH-02 — Dismiss “Update available” (if shown)

| Field | Description |
| --- | --- |
| **Preconditions** | TH shows store/update style dialog. |
| **Steps** | Tap **Later** (not **Update**); e.g. `laterButton` / `Later`. |
| **Expected** | Dialog dismissed; main TH UI reachable. |
| **Executed** | Conditional (not always shown in runs). |

### TC-TH-03 — Start flow from home / clock screen

| Field | Description |
| --- | --- |
| **Steps** | Wait for header/control containing **Start**; tap **Start** (prefer larger clickable chip vs label-only). |
| **Expected** | Employee / team selection appears (e.g. **Search by name**, roster cards). |
| **Executed** | Yes (adb taps + script polling for hierarchy). |

### TC-TH-04 — Select employee Barbara Murray

| Field | Description |
| --- | --- |
| **Steps** | Poll `uiautomator` dump until `text="Barbara Murray"` (scroll roster if needed); tap row / name. |
| **Expected** | PIN / welcome sheet for selected employee. |
| **Executed** | Yes. **Note:** Team list can be slow after **Start** — polling waits were required. |

### TC-TH-05 — PIN entry (1234)

| Field | Description |
| --- | --- |
| **Steps** | With keypad visible, tap digits **1 → 2 → 3 → 4** on **clickable** key cells (bounds from dump). |
| **Expected** | Transition past PIN to post-auth TH surface (shift / unscheduled CTA or home). |
| **Executed** | Yes. |

### TC-TH-06 — Offer: “Start unscheduled shift”

| Field | Description |
| --- | --- |
| **Steps** | Poll page source / dump for copy matching **Start unscheduled shift** (case variants); scroll if off-screen; tap CTA. |
| **Expected** | Unscheduled type chooser or next step in flow. |
| **Executed** | **Partial:** adb script reached taps; **Appium test** historically **failed** here (35s timeout — CTA not found in XML after PIN). |

### TC-TH-07 — Select shift type Unscheduled

| Field | Description |
| --- | --- |
| **Steps** | Tap **Unscheduled** (exact label or row). |
| **Expected** | Flow completes toward active shift / confirmation. |
| **Executed** | Yes (adb script). |

### TC-TH-08 — Final success (kiosk)

| Field | Description |
| --- | --- |
| **Steps** | Assert one of: **Enjoy your shift**; shift timer / elapsed; **Clock out** / **Clock in** / active shift cues (aligns with `pageSourceShowsPostUnscheduledSuccess` in repo). |
| **Expected** | At least one success signal visible / in hierarchy. |
| **Executed** | **Inconclusive on pure uiautomator dumps** (Compose may omit **Enjoy your shift**); Appium path can assert via `getPageSource` with retries. |

**Session constraint (repo rule):** Do **not** automate **Logout** / session teardown on TH; prefer **`noReset`** / `activateApp` patterns.

---

## B. Employer web — DVW login through Punch edit

### TC-WEB-01 — Open DVW and reach login

| Field | Description |
| --- | --- |
| **Steps** | Navigate to `https://dvw.harridev.com`; use **Login** → `/user/login`. |
| **Expected** | Email + password fields and **Log in**. |
| **Executed** | Yes (Playwright MCP). **Note:** reCAPTCHA can briefly block **Log in** until resolved. |

### TC-WEB-02 — Employer login

| Field | Description |
| --- | --- |
| **Steps** | Fill **sahar@breaks2.qa** and password; submit **Log in**. |
| **Expected** | Redirect to portal (e.g. **My locations** / **access-portal/main**). |
| **Executed** | Yes. |

### TC-WEB-03 — Select location CA location [Paid time]

| Field | Description |
| --- | --- |
| **Steps** | From shell, open **brand / location** control; ensure list scope **All** if needed; select row **CA location [Paid time]** (under **sahar-breaks2 > Breaks PS TZ** in observed UI). |
| **Expected** | Header shows **CA location [Paid time]**; downstream modules scoped to that brand. |
| **Executed** | Yes (Punch page after navigate + picker). |

### TC-WEB-04 — Open Punch Management (“punch web”)

| Field | Description |
| --- | --- |
| **Steps** | Navigate to **`/punch-management`** (or **Workforce Management → Punch management** per product menu). |
| **Expected** | **Punch Management** grid; date and filters visible. |
| **Executed** | Yes. |

### TC-WEB-05 — Open Edit punch for Barbara Murray

| Field | Description |
| --- | --- |
| **Preconditions** | Grid lists **Barbara Murray** for target business day (e.g. **May 10, 2026** in session). |
| **Steps** | Click row **edit** control (pencil); modal **Edit punch** opens. |
| **Expected** | **Clock in** / **Clock out** fields visible; employee identity matches **Barbara Murray**. |
| **Executed** | Yes (unscheduled on-shift row). |

### TC-WEB-06 — Set clock-in to 2:00 PM and save

| Field | Description |
| --- | --- |
| **Steps** | Set **Clock in** (`input[name="__clock-in-time-picker"]`) to **`2:00 pm`** (or equivalent); click **Save**. |
| **Expected** | Modal closes; grid **Clock in/out** shows **02:00 PM** (or consistent formatted time). |
| **Executed** | Yes — grid showed **02:00 PM - On shift** after save. |

**Knowledge note:** Punch validators use **brand timezone** “now,” not browser OS time; if saves fail, try **time picker** instead of raw typing (see `AppiumAgentic/knowledge/harri/punch-management/punch-view.md`).

---

## C. Summary matrix

| ID | Name | Channel | Result in session |
| --- | --- | --- | --- |
| TC-TH-01 | Launch TH | adb / Appium | Pass |
| TC-TH-02 | Later (update) | conditional | N/A if no dialog |
| TC-TH-03 | Tap Start | adb | Pass |
| TC-TH-04 | Barbara Murray | adb | Pass (with wait/scroll) |
| TC-TH-05 | PIN 1234 | adb | Pass |
| TC-TH-06 | Start unscheduled shift | adb vs Appium | adb script tapped; **Appium run failed** (timeout) |
| TC-TH-07 | Unscheduled type | adb | Pass (tap) |
| TC-TH-08 | Kiosk success assert | adb / Appium | **Inconclusive** on dump-only; Appium multi-signal preferred |
| TC-WEB-01–04 | DVW → Punch | Playwright MCP | Pass |
| TC-WEB-05–06 | Edit punch 2 PM + save | Playwright MCP | Pass |
| TC-TH-09 | Clock out + meal/rest attestation (Yes) | adb script | **Partial** — **Clock out** tapped; attestation UI often **not** matched by `text="Yes"` in dump; verify on tablet or extend patterns |

---

## Related docs

- `docs/teamhub-unscheduled-flow-failure-analysis.md` — TH unscheduled automation issues.
- `docs/teamhub-unscheduled-automation-issue.md` — short index.
- `AppiumAgentic/knowledge/harri/punch-management/punch-view.md` — Punch / **Edit punch** behavior.
