import {
  clickTextWithScroll,
  scrollIntoViewAndClick,
  swipeUp,
  tryClick,
} from './teamhub-ui.js';

/**
 * Compose often splits subtitle and title; climb to a clickable ancestor that also
 * mentions CA location.
 */
export async function tapCaPaidTimeCompositeRow(driver, maxPasses = 20) {
  const anchors = ['[Paid time]', 'Paid time'];
  for (let pass = 0; pass < maxPasses; pass += 1) {
    for (const anchor of anchors) {
      const qp = anchor.replace(/"/g, '\\"');
      const xp = `//*[contains(@text,"${qp}")]`;
      const tip = await driver.$(xp);
      await tip.waitForDisplayed({ timeout: 450 }).catch(() => {});
      if (!(await tip.isDisplayed().catch(() => false))) continue;

      const rowStrict = `${xp}/ancestor::*[@clickable="true"][.//*[contains(@text,"CA") and contains(@text,"location")]][1]`;
      if (await tryClick(driver, rowStrict, 800)) return true;

      const rowLoose = `${xp}/ancestor::*[@clickable="true"][.//*[contains(@text,"CA")] and .//*[contains(@text,"location")]][1]`;
      if (await tryClick(driver, rowLoose, 800)) return true;

      await tip.click();
      await driver.pause(600);
      return true;
    }
    await swipeUp(driver);
    await driver.pause(380);
  }
  return false;
}

export async function pauseUntilLocationListHydrated(driver, timeoutMs = 32000) {
  await driver.pause(1200);
  const picker = await driver.$('//*[contains(@text,"Select location")]');
  if (!(await picker.isDisplayed().catch(() => false))) return;

  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const caRowHint = await driver.$(
      '//*[contains(@text,"CA") and contains(@text,"location")]',
    );
    if (await caRowHint.isDisplayed().catch(() => false)) return;

    const paidHint = await driver.$('//*[contains(@text,"Paid time")]');
    const paidBrace = await driver.$('//*[contains(@text,"[Paid time]")]');
    const anyPaid =
      (await paidHint.isDisplayed().catch(() => false)) ||
      (await paidBrace.isDisplayed().catch(() => false));
    if (anyPaid) return;

    await driver.pause(650);
  }
}

export async function tapCaPaidTimeLocation(driver) {
  await pauseUntilLocationListHydrated(driver);
  const sequences = [
    () => tapCaPaidTimeCompositeRow(driver),
    async () => {
      await scrollIntoViewAndClick(driver, 'CA location', true, {
        fallbackMaxScroll: 22,
      });
      return true;
    },
    async () => {
      await scrollIntoViewAndClick(driver, '[Paid time]', true, {
        fallbackMaxScroll: 22,
      });
      return true;
    },
    async () => {
      await scrollIntoViewAndClick(driver, 'Paid time', true, {
        fallbackMaxScroll: 22,
      });
      return true;
    },
    async () => {
      await clickTextWithScroll(driver, '[Paid time]', {
        partial: true,
        maxScroll: 22,
      });
      return true;
    },
  ];

  for (const run of sequences) {
    try {
      if ((await run()) === true) return;
    } catch {
      /* try next */
    }
  }
  throw new Error(
    'Could not tap CA location / [Paid time] row (wrong screen or labels differ — check UIAutomator hierarchy).',
  );
}
