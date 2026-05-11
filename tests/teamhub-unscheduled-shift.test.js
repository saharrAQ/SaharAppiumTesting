/**
 * Team Hub — **state-machine unscheduled shift** (Appium + UiAutomator2 + WebdriverIO).
 *
 * Flow (matches MCP-style steps in docs):
 * 1. launch / foreground TH
 * 2–3. Start visible → tap Start
 * 4–5. Employee visible → tap employee
 * 6–7. PIN keypad → enter PIN
 * 8. activate_app (re-focus TH)
 * 9–10. Start Unscheduled Shift → tap
 * 11. Unscheduled → final multi-signal assert
 *
 * Prerequisites: Appium on APPIUM_HOST:APPIUM_PORT, ANDROID_UDID. Loads `AppiumAgentic/.env` when present.
 */
import '../AppiumAgentic/utils/load-project-env-once.js';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ensureUa2Healthy,
  executeWithUa2Recovery,
  isInstrumentationProcessError,
  withActionRetries,
} from '../AppiumAgentic/utils/appium-uiautomator2-resilience.js';
import {
  TEAMHUB_APP_ACTIVITY,
  TEAMHUB_APP_PACKAGE,
  assertTeamHubInForeground,
} from '../AppiumAgentic/utils/teamhub-app.js';
import { enterPin, waitForTeamHubPinKeypad } from '../AppiumAgentic/utils/teamhub-pin-entry.js';
import {
  assertUnscheduledShiftFlowSuccess,
  tapStartUnscheduledShift,
  tapUnscheduledShiftType,
  waitForStartUnscheduledOffer,
} from '../AppiumAgentic/utils/teamhub-unscheduled-shift-flow.js';
import {
  dismissBlockingDialogs,
  isEmployeeSelectorScreen,
  scrollIntoViewAndClick,
  tapStart,
  waitForStartButton,
  waitForVisibleText,
} from '../AppiumAgentic/utils/teamhub-ui.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.join(__dirname, '..');

const EMPLOYEE_NAME = process.env.TEAMHUB_EMPLOYEE_NAME ?? 'Barbara Murray';
const PIN = process.env.TEAMHUB_EMPLOYEE_PIN ?? '1234';

const SCREENSHOT_PATH = path.join(projectRoot, 'screenshots', 'teamhub-unscheduled-shift.png');
const SCREENSHOT_SUCCESS_PATH = path.join(projectRoot, 'screenshots', 'teamhub-enjoy-shift.png');

async function main() {
  fs.mkdirSync(path.dirname(SCREENSHOT_PATH), { recursive: true });

  const udid = (process.env.ANDROID_UDID ?? '').trim() || 'emulator-5554';

  await executeWithUa2Recovery(
    {
      udid,
      appPackage: TEAMHUB_APP_PACKAGE,
      appActivity: TEAMHUB_APP_ACTIVITY,
    },
    async (driver) => {
      // 1. launch_app → EXPECT TH foreground (not launcher)
      await driver.activateApp(TEAMHUB_APP_PACKAGE);
      await ensureUa2Healthy(driver, 'after activateApp');
      await assertTeamHubInForeground(driver);

      await driver.pause(5500);
      await withActionRetries('dismiss dialogs', async () => {
        await dismissBlockingDialogs(driver);
      });
      await driver.pause(4000);
      await ensureUa2Healthy(driver, 'after dismissBlockingDialogs');
      await assertTeamHubInForeground(driver);

      // 2–3. wait_for_element("Start") → tap Start (skip if already on employee list)
      if (!(await isEmployeeSelectorScreen(driver))) {
        await withActionRetries('wait Start button', async () => {
          await waitForStartButton(driver);
        });
        await withActionRetries('tap Start', async () => {
          await tapStart(driver);
        });
      } else {
        await driver.pause(800);
      }

      await ensureUa2Healthy(driver, 'employee list / dashboard');
      await assertTeamHubInForeground(driver);

      // 4–5. wait_for_element(employee) → tap employee
      await withActionRetries(`wait "${EMPLOYEE_NAME}"`, async () => {
        await waitForVisibleText(driver, EMPLOYEE_NAME, { partial: false });
      });
      await withActionRetries('select employee row', async () => {
        try {
          await scrollIntoViewAndClick(driver, EMPLOYEE_NAME, false);
        } catch (e) {
          if (isInstrumentationProcessError(e)) throw e;
          await scrollIntoViewAndClick(driver, EMPLOYEE_NAME, true);
        }
      });

      // 6–7. PIN keypad → enter_pin_keypad (WebdriverIO: wait + enterPin)
      await ensureUa2Healthy(driver, 'before PIN');
      await withActionRetries('wait PIN keypad', async () => {
        await waitForTeamHubPinKeypad(driver);
      });
      await withActionRetries('enterPin', async () => {
        await enterPin(driver, PIN);
      });

      // 8. activate_app(com.harri.hub)
      await driver.pause(800);
      await driver.activateApp(TEAMHUB_APP_PACKAGE).catch(() => {});
      await driver.pause(1200);
      await assertTeamHubInForeground(driver);
      await ensureUa2Healthy(driver, 'after PIN / activateApp');

      // 9–10. wait "Start Unscheduled Shift" → tap
      await withActionRetries('wait for Start Unscheduled Shift', async () => {
        await waitForStartUnscheduledOffer(driver);
      });
      await withActionRetries('tap Start Unscheduled Shift', async () => {
        await tapStartUnscheduledShift(driver);
      });

      await driver.pause(1800);
      await ensureUa2Healthy(driver, 'after Start Unscheduled Shift CTA');

      // 11. tap Unscheduled
      await withActionRetries('tap Unscheduled', async () => {
        await tapUnscheduledShiftType(driver);
      });

      await ensureUa2Healthy(driver, 'after Unscheduled selection');

      // FINAL: Enjoy your shift OR shift timer OR active shift UI
      await withActionRetries('assert post-unscheduled success', async () => {
        await assertUnscheduledShiftFlowSuccess(driver);
      });

      await driver.pause(800);
      await driver.saveScreenshot(SCREENSHOT_SUCCESS_PATH);
      await driver.pause(400);
      await driver.saveScreenshot(SCREENSHOT_PATH);
      console.log(
        'PASS: Unscheduled shift flow; success signals OK. Screenshots:',
        SCREENSHOT_SUCCESS_PATH,
        SCREENSHOT_PATH,
      );
    },
  );
}

main().catch((err) => {
  if (isInstrumentationProcessError(err)) {
    console.error(
      'UiAutomator2 dropped mid-session: cold-boot the AVD, ensure ANDROID_HOME on Appium, restart Appium—TEAMHUB_UA2_SESSION_MAX_ATTEMPTS retries a fresh driver.',
    );
  }
  console.error(err);
  process.exit(1);
});
