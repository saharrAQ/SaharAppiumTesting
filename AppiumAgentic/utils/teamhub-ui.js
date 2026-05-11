import { isInstrumentationProcessError } from './appium-uiautomator2-resilience.js';

/** @typedef {{ rethrowInstrumentation?: boolean }} TryClickOpts */

/**
 * @param {import('webdriverio').Browser} driver
 * @param {string} using
 * @param {number} [timeoutMs]
 * @param {TryClickOpts} [opts]
 */
export async function tryClick(driver, using, timeoutMs = 1200, opts = {}) {
  const { rethrowInstrumentation = false } = opts;
  try {
    const el = await driver.$(using);
    await el.waitForDisplayed({ timeout: timeoutMs });
    await el.click();
    await driver.pause(550);
    return true;
  } catch (e) {
    if (rethrowInstrumentation && isInstrumentationProcessError(e)) throw e;
    return false;
  }
}

/** One quick pass over known blockers (update dialog, etc.). Short timeouts only. */
export async function dismissBlockingDialogs(driver) {
  const selectors = [
    'android=new UiSelector().resourceId("com.harri.hub:id/laterButton")',
    'android=new UiSelector().text("Later")',
    'android=new UiSelector().text("SKIP")',
    'android=new UiSelector().text("Not now")',
  ];
  for (let pass = 0; pass < 4; pass += 1) {
    let closed = false;
    for (const sel of selectors) {
      if (await tryClick(driver, sel, 650)) closed = true;
    }
    if (!closed) break;
  }
}

export async function swipeUp(driver, percent = 0.65) {
  const { width, height } = await driver.getWindowSize();
  await driver.execute('mobile: swipeGesture', {
    left: 0,
    top: 0,
    width,
    height,
    direction: 'up',
    percent,
  });
}

/**
 * @param {import('webdriverio').Browser} driver
 * @param {number} [maxScroll]
 */
export async function clickTextWithScroll(
  driver,
  text,
  { partial = false, maxScroll = 14 } = {},
) {
  const sel = partial
    ? `android=new UiSelector().textContains("${text}")`
    : `android=new UiSelector().text("${text}")`;
  for (let i = 0; i < maxScroll; i += 1) {
    const el = await driver.$(sel);
    if (
      (await el.isExisting().catch(() => false)) &&
      (await el.isDisplayed().catch(() => false))
    ) {
      await el.click();
      await driver.pause(700);
      return;
    }
    await swipeUp(driver);
    await driver.pause(380);
  }
  throw new Error(`Could not find ${partial ? `textContains "${text}"` : `text "${text}"`}`);
}

/**
 * Scroll a scrollable region until the target row is visible, then tap.
 * @param {boolean} partial
 * @param {{ fallbackMaxScroll?: number }} [scrollOpts] — default fallback max scroll 20
 */
export async function scrollIntoViewAndClick(driver, text, partial, scrollOpts = {}) {
  const { fallbackMaxScroll = 20 } = scrollOpts;
  const inner = partial
    ? `new UiSelector().textContains("${text}")`
    : `new UiSelector().text("${text}")`;
  const shells = [
    `android=new UiScrollable(new UiSelector().scrollable(true).instance(0)).scrollIntoView(${inner})`,
    `android=new UiScrollable(new UiSelector().scrollable(true)).scrollIntoView(${inner})`,
  ];
  for (const sel of shells) {
    const el = await driver.$(sel);
    try {
      await el.waitForDisplayed({ timeout: 15000 });
      await el.click();
      await driver.pause(700);
      return;
    } catch (e) {
      if (isInstrumentationProcessError(e)) throw e;
      /* try next shell */
    }
  }
  await clickTextWithScroll(driver, text, {
    partial,
    maxScroll: fallbackMaxScroll,
  });
}

/**
 * Toolbar **Start** is absent on **`…EmployeeSelectorActivity`**. Skip **tapStart** when resuming there.
 */
export async function isEmployeeSelectorScreen(driver) {
  const act = await driver.getCurrentActivity().catch(() => '');
  const yes = /EmployeeSelector|employeeselector/i.test(act || '');
  if (yes) {
    console.log(
      `[Team Hub] EmployeeSelector detected (activity=.${String(act)}) — skipping toolbar Start`,
    );
  }
  return yes;
}

/**
 * Primary dashboard CTA: tap **Start** (Compose toolbar); fallback **Shift Start**.
 */
/** Poll until **Start** (toolbar CTA) is displayed — state-machine step before `tapStart`. */
export async function waitForStartButton(driver, timeoutMs = 25000) {
  const candidates = [
    '//*[@clickable="true"][.//android.widget.TextView[@text="Start"]]',
    '//*[@clickable="true"][.//*[normalize-space(@text)="Start"]]',
    'android=new UiSelector().text("Start").clickable(true)',
    '//android.widget.TextView[@text="Start"]',
    'android=new UiSelector().text("Shift Start").clickable(true)',
  ];
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    for (const sel of candidates) {
      const el = await driver.$(sel);
      if ((await el.isExisting().catch(() => false)) && (await el.isDisplayed().catch(() => false))) {
        return;
      }
    }
    await driver.pause(450);
  }
  throw new Error(`Start button not visible within ${timeoutMs}ms`);
}

/**
 * Poll until **`text`** matches a displayed node (employee row, CTA label, etc.).
 * @param {import('webdriverio').Browser} driver
 */
export async function waitForVisibleText(
  driver,
  text,
  { partial = false, timeoutMs = 25000 } = {},
) {
  const sel = partial
    ? `android=new UiSelector().textContains("${text}")`
    : `android=new UiSelector().text("${text}")`;
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const el = await driver.$(sel);
    if ((await el.isExisting().catch(() => false)) && (await el.isDisplayed().catch(() => false))) {
      return;
    }
    await driver.pause(450);
  }
  throw new Error(`Text not visible within ${timeoutMs}ms: "${text}"`);
}

export async function tapStart(driver) {
  await driver.pause(1500);
  const candidates = [
    '//*[@clickable="true"][.//android.widget.TextView[@text="Start"]]',
    '//*[@clickable="true"][.//*[normalize-space(@text)="Start"]]',
    '//android.widget.TextView[@text="Start"]/ancestor::*[@clickable="true"][1]',
    'android=new UiSelector().text("Start").clickable(true)',
    '//*[@text="Start" and (@clickable="true" or @focusable="true")]',
    '//android.widget.TextView[@text="Start"]',
    '//android.widget.Button[@text="Start"]',
    '//*[normalize-space(@text)="Start"]',
    'android=new UiSelector().text("Start")',
    'android=new UiSelector().descriptionContains("Start")',
    '~Start',
    'android=new UiSelector().className("android.widget.Button").text("Start")',
    'android=new UiSelector().text("Shift Start").clickable(true)',
    '//android.widget.TextView[@text="Shift Start"]',
    '//android.widget.Button[@text="Shift Start"]',
    'android=new UiSelector().text("Shift Start")',
    '//*[contains(@text, "Shift Start")]',
  ];
  const perSelMs = 4500;
  for (const sel of candidates) {
    if (await tryClick(driver, sel, perSelMs)) return;
  }
  for (let r = 0; r < 3; r += 1) {
    await driver.pause(2000);
    for (const sel of candidates) {
      if (await tryClick(driver, sel, perSelMs)) return;
    }
  }
  for (const args of [
    ['Start', false],
    ['Start', true],
    ['Shift Start', false],
    ['Shift Start', true],
  ]) {
    try {
      await scrollIntoViewAndClick(driver, args[0], args[1]);
      return;
    } catch (e) {
      if (isInstrumentationProcessError(e)) throw e;
      /* next */
    }
  }
  await clickTextWithScroll(driver, 'Start', { partial: false, maxScroll: 8 });
}
