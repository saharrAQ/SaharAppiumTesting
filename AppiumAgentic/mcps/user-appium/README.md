# Appium MCP — Harri mobile stacks

This folder holds the **Appium MCP server** (`index.js`) and **session capability presets** for Appium-driven automation (Android / iOS / optional macOS desktop targets).

## Run locally (this repo)

```bash
cd <repo-root>
npm install
npm run mcp
```

Point Cursor at **`mcps/user-appium/index.js`** (Node ESM, stdio). This workspace’s **`.cursor/mcp.json`** registers the server as **`harri-appium`** with **`envFile`: `.env`**.

Runtime expectations:

- **Appium 2+** listening on **`APPIUM_HOST`** / **`APPIUM_PORT`** (defaults **`127.0.0.1`** / **`4723`**)
- Emulator or device; **`ANDROID_UDID`** should match the preset (often **`emulator-5554`**)
- **`ANDROID_APP`** or MCP **`launch_app`** `app_path` **unless** the preset defines **`appium:appPackage`** + **`appium:appActivity`** (Team Hub **`android_teamhub_installed`**)

MCP snapshots are written under **`test-cases/screenshots/appium-mcp/`** at runtime.

## Files

| File | Purpose |
| --- | --- |
| **`capabilities.json`** | Active capability presets keyed by name (`android`, `android_teamhub_installed`, `ios`, `general`). Used by **`utils/appium-capabilities-preset.js`** when **`APPIUM_CAPABILITIES_PRESET`** selects a key; **`utils/driver.js`** merges that fragment into WebdriverIO sessions. The MCP server can pass capability overrides per tool calls—see **`index.js`** schemas. |
| **`capabilities.example.json`** | Redacted template with **`<PLACEHOLDERS>`** — copy to **`capabilities.json`** (or merge keys) and substitute your device UDIDs, app paths, and versions. **Do not commit secrets or employee-specific paths** you consider sensitive; keep real values in **`.env`** / local **`capabilities.json`** when needed. |
| **`index.js`** | Stdio MCP server bridging tools to Appium/WebdriverIO. |

## Relation to Playwright MCP

Playwright MCP in this workspace runs **`@playwright/mcp`** (see **`.cursor/mcp.json`**). External setups sometimes add **`--init-page`** helpers to tighten **page** timeouts after navigation.

**Appium has no equivalent hook in this repo.** Timing and startup behavior belong in **capabilities** (and in any driver/session options your MCP exposes after **`new session`**). Prefer **explicit waits in flows** over very large implicit timeouts that mask flaky selectors.

## Editing `capabilities.json`

Each top-level key is a **preset** your tooling selects via **`APPIUM_CAPABILITIES_PRESET`** or by copying the object into another MCP/config layer.

Presets shipped here:

- **`android`** — UiAutomator2; **`appium:udid`** and optional **`appium:app`** (set **`ANDROID_APP`** in `.env` or MCP when not embedded).
- **`android_teamhub_installed`** — Team Hub (**`com.harri.hub`**) already on device: **`appium:appPackage`** + **`appium:appActivity`**, **`appium:noReset`: true** (stateful kiosk sessions).
- **`ios`** — XCUITest, simulator/device UDID, typically **`appium:app`** (`.app` for simulators; `.ipa` varies by signing/install flow).
- **`general`** — Example **mac2** desktop payload (**Safari** **`bundleId`**); only if you automate macOS with Appium.

### Paths

Use **absolute** paths to `.apk` / `.app` / `.ipa`. Examples:

- **Windows:** `C:\\Dev\\HarriAgenticTesting\\apps\\HL.apk`
- **macOS:** `/Users/you/Dev/HarriAgenticTesting/apps/HL.apk`

### Fields already used in this repo’s presets

| Capability | Role |
| --- | --- |
| `appium:automationName` | Driver (**`UiAutomator2`**, **`XCUITest`**, **`mac2`**). |
| `platformName` / **`appium:platformName`** / **`appium:platformVersion`** | OS targeting. |
| `appium:deviceName` | Emulator/device friendly name (must match your local naming). |
| `appium:udid` | Stable id from **`adb devices`**, Xcode Devices, etc. |
| `appium:app` | Path to the build under test. |
| `appium:appPackage` / `appium:appActivity` | Launch already-installed Android app (no **`appium:app`**). |
| `appium:autoGrantPermissions` | Android — grant declared permissions on install when supported. |
| `appium:appWaitDuration` | Android — max wait for app activity readiness (ms). |
| `appium:uiautomator2ServerLaunchTimeout` | Android — UiAutomator2 server startup timeout (ms). |
| `appium:waitForIdleTimeout` | Android — idle-wait tuning for UiAutomator2 (ms). |
| `appium:wdaLaunchTimeout` | iOS — WebDriverAgent launch timeout (ms). |
| `appium:iosInstallPause` | iOS — brief pause after install (ms). |
| `appium:noReset` / `appium:fullReset` | Preserve vs wipe app data between sessions. |
| `appium:bundleId` | macOS / iOS target bundle id where applicable. |

After merging a preset, **`utils/driver.js`** still applies `.env` overrides: **`ANDROID_UDID`**, **`ANDROID_DEVICE_NAME`**, **`ANDROID_PLATFORM_VERSION`**, **`ANDROID_APP`** when set.

Extend or trim caps per [Appium capabilities](https://appium.io/docs/en/latest/guides/caps/) and your driver documentation.

## Cursor / MCP wiring

1. Configure the Appium MCP entry (this repo uses **`.cursor/mcp.json`** → **`harri-appium`** → **`node`** **`mcps/user-appium/index.js`**, **`envFile`: `.env`**).
2. Install **Appium 2+** and the drivers you need (**`uiautomator2`**, **`xcuitest`**, etc.).
3. Start **emulator / simulator / device** and align **`capabilities.json`** (or `.env`) with the real UDID.
4. In Cursor, enable the server under **MCP** so tools are available to agents.

Server CLIs differ across ecosystems; capability **objects** you pass must match **your** MCP host. Harri specifics for Team Hub (**`com.harri.hub`**) live under **`knowledge/harri/`** and **`.cursor/rules/`** where applicable.

## Agents

Before calling Appium MCP tools, **read that server’s tool schemas** in **`index.js`** (same discipline as Playwright). Product behavior notes remain in **`knowledge/harri/`** and **`.cursor/skills/harri/`** where they apply; extend mobile skills separately as the project grows.
