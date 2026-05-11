import { isInstrumentationProcessError } from './appium-uiautomator2-resilience.js';
import { TEAMHUB_APP_PACKAGE } from './teamhub-app.js';
import { scrollIntoViewAndClick, tryClick } from './teamhub-ui.js';

export async function tapUnscheduledShiftType(driver) {
  const labels = [
    ['Unscheduled', false],
    ['UNSCHEDULED', false],
  ];
  for (const [label, partial] of labels) {
    try {
      await scrollIntoViewAndClick(driver, label, partial);
      return;
    } catch (e) {
      if (isInstrumentationProcessError(e)) throw e;
    }
  }
  const xpaths = [
    '//*[@clickable="true"][.//android.widget.TextView[@text="Unscheduled"]]',
    '//*[normalize-space(@text)="Unscheduled" and (@clickable="true" or @focusable="true")]',
    '//*[contains(@text, "Unscheduled") and @clickable="true"]',
  ];
  for (const xp of xpaths) {
    if (await tryClick(driver, xp, 4500, { rethrowInstrumentation: true })) return;
  }
  console.warn(
    '[Team Hub] No separate “Unscheduled” chooser found — continuing (some builds go straight to confirmation).',
  );
}

export async function assertEnjoyYourShift(driver, timeoutMs = 30000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const xml = await driver.getPageSource().catch(() => '');
    if (/enjoy your shift/i.test(xml)) return;
    await driver.pause(500);
  }
  throw new Error(
    `Expected success copy like "Enjoy your shift" (${timeoutMs}ms) after choosing unscheduled — not found.`,
  );
}

/** Multi-signal success after **Unscheduled** (state-machine final gate). */
export function pageSourceShowsPostUnscheduledSuccess(xml) {
  const s = String(xml || '');
  if (/enjoy your shift/i.test(s)) return true;
  if (/shift\s*timer|time\s*remaining|elapsed\s*time/i.test(s)) return true;
  if (/clock\s*out|clock\s*in|break\s*end|take\s*a?\s*break|end\s*shift/i.test(s)) return true;
  if (/active\s*shift|on\s*shift|current\s*shift|shift\s*started/i.test(s)) return true;
  return false;
}

/**
 * **Final assertion:** Enjoy your shift **or** shift timer **or** active-shift / clock UI anchors.
 * @param {import('webdriverio').Browser} driver
 */
export async function assertUnscheduledShiftFlowSuccess(driver, timeoutMs = 35000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const xml = await driver.getPageSource().catch(() => '');
    if (pageSourceShowsPostUnscheduledSuccess(xml)) return;
    await driver.pause(500);
  }
  throw new Error(
    `Expected post-unscheduled success (Enjoy your shift / shift timer / active shift UI) within ${timeoutMs}ms.`,
  );
}

export async function tapStartUnscheduledShift(driver) {
  const shiftLabels = [
    ['Start unscheduled shift', false],
    ['Start Unscheduled Shift', false],
    ['unscheduled shift', true],
  ];
  let ok = false;
  for (const [label, partial] of shiftLabels) {
    try {
      await scrollIntoViewAndClick(driver, label, partial);
      ok = true;
      break;
    } catch (e) {
      if (isInstrumentationProcessError(e)) throw e;
    }
  }
  if (!ok) {
    const xpaths = [
      '//*[contains(@text, "Start unscheduled shift")]',
      '//*[contains(@text, "Start Unscheduled Shift")]',
      '//*[contains(@text, "unscheduled shift") and @clickable="true"]',
      '//*[contains(@text, "unscheduled shift")]',
    ];
    for (const xp of xpaths) {
      if (await tryClick(driver, xp, 5000, { rethrowInstrumentation: true })) {
        ok = true;
        break;
      }
    }
  }
  if (!ok) {
    throw new Error(
      'Could not tap "Start unscheduled shift" (verify label with uiautomator dump / Appium Inspector).',
    );
  }
}

export async function waitForStartUnscheduledOffer(driver, timeoutMs = 35000) {
  const deadline = Date.now() + timeoutMs;
  let lastActivateMs = -60_000;
  while (Date.now() < deadline) {
    const pkg = await driver.getCurrentPackage().catch(() => '');
    const t = Date.now();
    if (pkg && pkg !== TEAMHUB_APP_PACKAGE && t - lastActivateMs > 4500) {
      await driver.activateApp(TEAMHUB_APP_PACKAGE).catch(() => {});
      lastActivateMs = t;
      await driver.pause(1400);
      continue;
    }
    const xml = await driver.getPageSource().catch(() => '');
    if (/start unscheduled shift|unscheduled shift/i.test(xml)) return;
    await driver.pause(600);
  }
  throw new Error(
    `Unscheduled shift action not found (${timeoutMs}ms): expected copy like "Start unscheduled shift" on screen after PIN.`,
  );
}
