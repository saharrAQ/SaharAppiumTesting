/**
 * Team Hub employee PIN entry: secure **`EditText`** (password flag or focused Compose field) or
 * on-screen keypad — **one digit per action**.
 *
 * After each digit: verify masking feedback in the PIN area—**bullet / middot / star** characters
 * in page source or the secure field (**“something shows in the PIN place”** per tap).
 *
 * - **PIN string** (tests often default **`1234`**): **one action per digit**; when mask checks run, verify after **each**.
 * - **`TEAMHUB_PIN_EXPECT_MASK_AFTER_EACH=1`**: after each digit, wait until bullet/dot/star count in
 *   page source **increases** (many TH builds expose no glyphs — leave unset for keypad-only flows).
 *
 * - **`TEAMHUB_PIN_ADB_INPUT=0`**: do not send PIN via **`adb shell input text`** (on by default for digit PINs).
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { isInstrumentationProcessError } from './appium-uiautomator2-resilience.js';

/** Count mask-like glyphs in arbitrary text / XML chunk. */
function maskLikeCountInString(text) {
  if (!text) return 0;
  const s = String(text);
  let n = 0;
  n += (s.match(/\u2022/g) || []).length;
  n += (s.match(/\u2219|\u22C5|•|·|\*|●/g) || []).length;
  return n;
}

/**
 * TH PIN field: legacy uses `password="true"`; Jetpack Compose often exposes `EditText` with
 * `password="false"` while the row is focused (still shows mask children in the hierarchy).
 * @param {import('webdriverio').Browser} driver
 * @returns {Promise<import('webdriverio').ChainablePromiseElement | null>}
 */
export async function resolveTeamHubPinField(driver) {
  const tries = [
    '//android.widget.EditText[@password="true"]',
    '//android.widget.EditText[@focused="true"]',
    '//android.widget.EditText[.//android.widget.TextView[@text="*" or @text="•"]]',
    // Compose PIN: field is clickable before it reports focused=true — still needs a tap before keypad digits register.
    '//androidx.compose.ui.platform.ComposeView//android.widget.EditText[@clickable="true"]',
  ];
  for (const xp of tries) {
    const el = await driver.$(xp);
    if ((await el.isExisting().catch(() => false)) && (await el.isDisplayed().catch(() => false))) {
      return el;
    }
  }
  return null;
}

/**
 * Estimate mask indicators visible after a PIN digit (globally imperfect; Compose varies).
 * @param {import('webdriverio').Browser} driver
 */
export async function estimateVisiblePinMaskIndicators(driver) {
  const xml = await driver.getPageSource().catch(() => '');
  let score = maskLikeCountInString(xml);

  const passEl = await resolveTeamHubPinField(driver);
  if (passEl) {
    const a = await passEl.getText().catch(() => '');
    const b = await passEl.getAttribute('text').catch(() => '');
    score = Math.max(score, maskLikeCountInString(`${a}${b}`));
  }

  return score;
}

/** Heuristic: Compose PIN sheet shows multiple numeric key labels. */
function pinKeypadLooksVisibleInXml(xml) {
  const s = String(xml || '');
  if (!s.includes('androidx.compose.ui.platform.ComposeView')) return false;
  let hits = 0;
  for (let d = 0; d <= 9; d += 1) {
    if (new RegExp(`android\\.widget\\.TextView[^>]*text="${d}"`).test(s)) hits += 1;
  }
  return hits >= 4;
}

/**
 * State-machine step: PIN **`EditText`** visible and keypad cluster present.
 * @param {import('webdriverio').Browser} driver
 */
export async function waitForTeamHubPinKeypad(driver, timeoutMs = 22000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const field = await resolveTeamHubPinField(driver);
    if (field && (await field.isDisplayed().catch(() => false))) {
      const xml = await driver.getPageSource().catch(() => '');
      if (pinKeypadLooksVisibleInXml(xml)) return;
    }
    await driver.pause(350);
  }
  throw new Error(`[PIN] keypad modal not ready within ${timeoutMs}ms`);
}

/**
 * Locate `adb.exe` for optional PIN injection (`adb shell input text`).
 */
function resolveAdbExecutableSync() {
  const candidates = [
    path.join(process.env.LOCALAPPDATA || '', 'Android', 'Sdk', 'platform-tools', 'adb.exe'),
    process.env.ANDROID_HOME
      ? path.join(process.env.ANDROID_HOME, 'platform-tools', 'adb.exe')
      : '',
    process.env.ANDROID_SDK_ROOT
      ? path.join(process.env.ANDROID_SDK_ROOT, 'platform-tools', 'adb.exe')
      : '',
  ].filter(Boolean);
  for (const p of candidates) {
    if (p && fs.existsSync(p)) return p;
  }
  return null;
}

/**
 * Sends digit PIN into the **focused** field (Team Hub Compose PIN row). Requires a device `adb` can see.
 * @returns {boolean}
 */
function tryAdbShellInputPin(raw) {
  const adb = resolveAdbExecutableSync();
  if (!adb) return false;
  const udid = process.env.ANDROID_UDID || 'emulator-5554';
  const r = spawnSync(adb, ['-s', udid, 'shell', 'input', 'text', raw], {
    encoding: 'utf8',
    windowsHide: true,
  });
  if (r.status === 0) return true;
  console.log('[PIN] adb input text failed, trying keyevent:', (r.stderr || r.stdout || '').trim().slice(0, 120));
  const keycodes = String(raw).split('').map((d) => 7 + Number(d));
  if (keycodes.some((k) => !Number.isInteger(k) || k < 7 || k > 16)) return false;
  const args = ['-s', udid, 'shell', 'input'];
  for (const k of keycodes) {
    args.push('keyevent', String(k));
  }
  const r2 = spawnSync(adb, args, { encoding: 'utf8', windowsHide: true });
  return r2.status === 0;
}

/**
 * Tablet PIN keypad centers from live TH dump (**2560×1600**). Scaled to current window for
 * **`mobile: clickGesture`** when keycodes / UI taps do not mutate the Compose PIN field.
 */
const KEYPAD_CENTERS_2560x1600 = {
  '1': [1135, 940],
  '2': [1281, 940],
  '3': [1427, 940],
  '4': [1135, 1075],
  '5': [1281, 1075],
  '6': [1427, 1075],
  '7': [1135, 1210],
  '8': [1281, 1210],
  '9': [1427, 1210],
  '0': [1281, 1345],
};

async function tapPinKeypadByScaledCoords(driver, digit) {
  const n = Number(digit);
  if (!Number.isInteger(n) || n < 0 || n > 9) return false;
  const ref = KEYPAD_CENTERS_2560x1600[digit];
  if (!ref) return false;
  const [rx, ry] = ref;
  const { width, height } = await driver.getWindowSize();
  const x = Math.round((rx / 2560) * width);
  const y = Math.round((ry / 1600) * height);
  try {
    await driver.execute('mobile: clickGesture', { x, y });
    await driver.pause(400);
    return true;
  } catch {
    return false;
  }
}

async function pinTryClick(driver, using, timeoutMs) {
  try {
    const el = await driver.$(using);
    await el.waitForDisplayed({ timeout: timeoutMs });
    await el.click();
    await driver.pause(520);
    return true;
  } catch (e) {
    if (isInstrumentationProcessError(e)) throw e;
    return false;
  }
}

async function enterPinDigit(driver, digit, index) {
  const n = Number(digit);
  if (!Number.isInteger(n) || n < 0 || n > 9) {
    throw new Error(`PIN: invalid digit "${digit}" (${index + 1})`);
  }

  /**
   * After the first keypad tap, a11y focus often sits on the **key** (`focused="true"` on the digit `View`),
   * not the **`EditText`**, so **`pressKeyCode`** / IME input can be ignored. Re-focus the field each digit.
   */
  const pinEl = await resolveTeamHubPinField(driver);
  if (pinEl && (await pinEl.isDisplayed().catch(() => false))) {
    await pinEl.click();
    await driver.pause(260);
  }

  if (process.env.TEAMHUB_PIN_COORD_FIRST !== '0' && process.env.TEAMHUB_PIN_COORD_TAP !== '0') {
    const okGest = await tapPinKeypadByScaledCoords(driver, digit);
    if (okGest) {
      await driver.pause(200);
      return;
    }
    console.warn('[PIN] scaled keypad coordinate tap missed; falling back to key/UI selectors.');
  }

  /** Fallback path when **`TEAMHUB_PIN_COORD_FIRST=0`** or coords tap is disabled (`TEAMHUB_PIN_COORD_TAP=0`). */
  await driver.pressKeyCode(7 + n);
  await driver.pause(380);

  const waitMs = index === 0 ? 1200 : 700;
  const candidates = [
    // Scope to Team Hub Compose root so we do not hit stray "1" labels elsewhere.
    `//androidx.compose.ui.platform.ComposeView//android.view.View[@clickable="true"][.//android.widget.TextView[@text="${digit}"]]`,
    `//*[@clickable="true"][.//android.widget.TextView[@text="${digit}"]]`,
    `//android.widget.TextView[@text="${digit}"]`,
    `android=new UiSelector().text("${digit}").clickable(true)`,
    `//android.widget.Button[@text="${digit}"]`,
    `android=new UiSelector().className("android.widget.Button").text("${digit}")`,
    `android=new UiSelector().text("${digit}")`,
    `android=new UiSelector().description("${digit}")`,
    `android=new UiSelector().descriptionContains("${digit}")`,
  ];
  for (const sel of candidates) {
    if (await pinTryClick(driver, sel, waitMs)) {
      await driver.pause(200);
      return;
    }
  }

  if (process.env.TEAMHUB_PIN_COORD_TAP === '0') {
    return;
  }
  await tapPinKeypadByScaledCoords(driver, digit);
  await driver.pause(200);
}

/** Matches post-PIN Team Hub dashboards that expose the unscheduled CTA copy. */
function pageSourceShowsShiftOffer(xml) {
  return /start unscheduled shift|start scheduled shift|scheduled shift|unscheduled shift/i.test(
    String(xml || ''),
  );
}

/** After last digit Compose builds may need Enter, IME editor action, or an explicit confirmation control. */
async function trySubmitTeamHubPin(driver) {
  await driver.pressKeyCode(66);
  await driver.pause(480);
  for (const action of ['done', 'go', 'next', 'send']) {
    try {
      await driver.execute('mobile: performEditorAction', { action });
      await driver.pause(350);
    } catch {
      /* optional on some builds */
    }
  }
  const labels = ['Continue', 'OK', 'Done', 'Next', 'Sign in'];
  for (const t of labels) {
    const sel = `android=new UiSelector().text("${t}").clickable(true)`;
    const el = await driver.$(sel);
    if (!(await el.isExisting().catch(() => false))) continue;
    if (!(await el.isDisplayed().catch(() => false))) continue;
    try {
      await el.click();
      await driver.pause(520);
      return;
    } catch {
      /* try next label */
    }
  }
}

/**
 * Compose PIN `EditText` often ignores adb/setValue bulk but accepts sequential **`addValue`** per digit once focused.
 * @param {import('webdriverio').Browser} driver
 * @param {import('webdriverio').ChainablePromiseElement} pinField
 * @param {string} raw
 */
async function tryComposePinViaCharAddValue(driver, pinField, raw) {
  await pinField.click();
  await driver.pause(260);
  await pinField.clearValue().catch(() => {});
  await driver.pause(120);
  for (const ch of raw) {
    await pinField.addValue(ch);
    await driver.pause(220);
  }
  if (process.env.TEAMHUB_PIN_TRY_SUBMIT !== '0') {
    await trySubmitTeamHubPin(driver);
  }
  await driver.pause(900);
  const xml = await driver.getPageSource().catch(() => '');
  if (pageSourceShowsShiftOffer(xml)) {
    console.log('[PIN] per-character addValue on PIN field: shift actions visible.');
    return true;
  }
  return false;
}

async function waitPinMaskIncreases(driver, digit, digitIx, pinLen, prevScore, timeoutMs = 3400) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const now = await estimateVisiblePinMaskIndicators(driver);
    if (now > prevScore) {
      console.log(
        `[PIN] after tap ${digitIx}/${pinLen} (“${digit}”): masking in PIN area (${prevScore}→${now} indicator(s)).`,
      );
      return;
    }
    await driver.pause(140);
  }
  const final = await estimateVisiblePinMaskIndicators(driver);
  throw new Error(
    `[PIN] after tap ${digitIx}/${pinLen} (“${digit}”): expected more mask/dot/star indicators in PIN area (was ${prevScore}, still ${final}). Typical TH builds hide glyphs — do not set TEAMHUB_PIN_EXPECT_MASK_AFTER_EACH=1 or increase TEAMHUB_PIN_MASK_WAIT_MS.`,
  );
}

/**
 * @param {import('webdriverio').Browser} driver
 * @param {string} pin
 */
export async function enterPin(driver, pin) {
  const raw = String(pin ?? '');
  if (!/^\d+$/.test(raw) || raw.length < 1) {
    throw new Error('PIN must be a non-empty digit string.');
  }

  const checkEach = process.env.TEAMHUB_PIN_EXPECT_MASK_AFTER_EACH === '1';
  await driver.pause(1200);

  let pinField = await resolveTeamHubPinField(driver);
  const pwdAttr =
    pinField &&
    (await pinField
      .getAttribute('password')
      .catch(() => ''));
  /**
   * Jetpack Compose PIN often uses `password="false"` — bulk `setValue` may no-op while **per-character** `addValue`
   * works; keypad remains the final fallback (`TEAMHUB_PIN_COORD_TAP`).
   */
  const useNativeSecureField = pinField && String(pwdAttr) === 'true';
  const useKeypad = !useNativeSecureField;

  if (pinField && useNativeSecureField) {
    await pinField.click();
    await driver.pause(300);
    pinField = (await resolveTeamHubPinField(driver)) || pinField;
  }
  if (pinField && useKeypad && (await pinField.isDisplayed().catch(() => false))) {
    await pinField.click();
    await driver.pause(280);
  }

  if (
    process.env.TEAMHUB_PIN_CHAR_ADD !== '0' &&
    useKeypad &&
    pinField &&
    (await pinField.isDisplayed().catch(() => false))
  ) {
    try {
      pinField = (await resolveTeamHubPinField(driver)) || pinField;
      if (await tryComposePinViaCharAddValue(driver, pinField, raw)) {
        return;
      }
      console.log('[PIN] per-char addValue did not advance; clearing field — trying adb / bulk / keypad.');
      await pinField.clearValue().catch(() => {});
      await pinField.click().catch(() => {});
      await driver.pause(200);
      pinField = (await resolveTeamHubPinField(driver)) || pinField;
    } catch (e) {
      if (isInstrumentationProcessError(e)) throw e;
      console.log(
        '[PIN] per-char addValue path error; continuing with other strategies:',
        String(e?.message ?? e).slice(0, 120),
      );
      pinField = (await resolveTeamHubPinField(driver)) || pinField;
    }
  }

  if (useKeypad && process.env.TEAMHUB_PIN_ADB_INPUT !== '0') {
    if (tryAdbShellInputPin(raw)) {
      console.log('[PIN] adb shell input text sent; checking for shift list…');
      await driver.pause(550);
      if (process.env.TEAMHUB_PIN_TRY_SUBMIT !== '0') {
        await trySubmitTeamHubPin(driver);
      }
      await driver.pause(900);
      const adbXml = await driver.getPageSource().catch(() => '');
      if (pageSourceShowsShiftOffer(adbXml)) {
        console.log('[PIN] adb path: shift actions visible.');
        return;
      }
      if (pinField && (await pinField.isDisplayed().catch(() => false))) {
        await pinField.clearValue().catch(() => {});
        await pinField.click().catch(() => {});
        await driver.pause(200);
        pinField = (await resolveTeamHubPinField(driver)) || pinField;
      }
    }
  }

  /** Compose often accepts one-shot **`setValue`** / **`addValue`** on the focused PIN `EditText` where per-key input fails. */
  if (
    process.env.TEAMHUB_PIN_BULK_SET !== '0' &&
    useKeypad &&
    pinField &&
    (await pinField.isDisplayed().catch(() => false))
  ) {
    try {
      await pinField.setValue(raw);
      await driver.pause(450);
      if (process.env.TEAMHUB_PIN_TRY_SUBMIT !== '0') {
        await trySubmitTeamHubPin(driver);
      }
      await driver.pause(900);
      const xml = await driver.getPageSource().catch(() => '');
      if (pageSourceShowsShiftOffer(xml)) {
        console.log('[PIN] bulk field entry: shift actions visible — skipping keypad loop.');
        return;
      }
    } catch (e) {
      if (isInstrumentationProcessError(e)) throw e;
      console.log('[PIN] bulk setValue not accepted; falling back to per-digit entry.');
      await pinField.clearValue().catch(() => {});
      await pinField.click().catch(() => {});
      await driver.pause(200);
      pinField = (await resolveTeamHubPinField(driver)) || pinField;
    }
  }

  let prevMask = await estimateVisiblePinMaskIndicators(driver);

  for (let i = 0; i < raw.length; i += 1) {
    const digit = raw[i];
    const ix = i + 1;

    if (useNativeSecureField) {
      await pinField.addValue(digit);
      await driver.pause(220);
    } else {
      await enterPinDigit(driver, digit, i);
    }

    if (checkEach) {
      await waitPinMaskIncreases(driver, digit, ix, raw.length, prevMask);
      prevMask = await estimateVisiblePinMaskIndicators(driver);
    }
  }

  if (process.env.TEAMHUB_PIN_TRY_SUBMIT !== '0') {
    await trySubmitTeamHubPin(driver);
  }

  if (checkEach && raw.length) {
    console.log(`[PIN] completed PIN entry (${raw.length} digits) with per-digit mask checks.`);
  }
}

