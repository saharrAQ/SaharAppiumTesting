import { dismissBlockingDialogs, tryClick } from './teamhub-ui.js';
import { ensureUa2Healthy, withActionRetries } from './appium-uiautomator2-resilience.js';

/**
 * Must be called with Team Hub already in foreground (`activateApp` done by caller).
 * If email/password kiosk screen is visible, fill and submit; otherwise no-op (already signed in).
 *
 * @param {import('webdriverio').Browser} driver
 * @param {{ email: string; password: string; passwordWaitMs?: number }} p
 */
export async function maybeTeamHubEmailLogin(driver, p) {
  const passwordWaitMs = p.passwordWaitMs ?? 28000;

  await ensureUa2Healthy(driver, 'e2e login entry');
  await withActionRetries('dismiss dialogs', async () => dismissBlockingDialogs(driver));
  await driver.pause(2200);

  await ensureUa2Healthy(driver, 'e2e credentials scan');

  const passSel = '//android.widget.EditText[@password="true"]';
  const passEl = await driver.$(passSel);
  await passEl.waitForDisplayed({ timeout: passwordWaitMs }).catch(() => {});

  const needsPassword = await passEl.isDisplayed().catch(() => false);
  if (!needsPassword) {
    console.log('[Team Hub E2E] No password field — treating as already signed in.');
    return false;
  }

  const emailSelectors = [
    '//android.widget.EditText[not(@password="true")]',
    '//android.widget.EditText[@password="false"]',
    'android=new UiSelector().className("android.widget.EditText").instance(0)',
  ];

  let emailOk = false;
  for (const sel of emailSelectors) {
    const el = await driver.$(sel);
    await el.waitForDisplayed({ timeout: 4000 }).catch(() => {});
    if (await el.isDisplayed().catch(() => false)) {
      await el.click();
      await el.setValue(p.email);
      emailOk = true;
      await driver.pause(400);
      break;
    }
  }
  if (!emailOk) {
    throw new Error(
      'Team Hub login: could not find email / username EditText next to password field.',
    );
  }

  await passEl.click();
  await passEl.setValue(p.password);
  await driver.pause(400);

  await withActionRetries('tap login / submit', async () => {
    const loginButtons = [
      'android=new UiSelector().text("Log in").clickable(true)',
      'android=new UiSelector().text("Log In").clickable(true)',
      'android=new UiSelector().text("Login").clickable(true)',
      'android=new UiSelector().text("SIGN IN").clickable(true)',
      'android=new UiSelector().text("Sign in").clickable(true)',
      'android=new UiSelector().text("Sign In").clickable(true)',
      'android=new UiSelector().textMatches("(?i).*sign in.*").clickable(true)',
      '//*[@text="Log in" or @text="Sign in" or @text="Login"]',
      'android=new UiSelector().descriptionContains("Sign in")',
    ];
    let submitted = false;
    for (const sel of loginButtons) {
      if (await tryClick(driver, sel, 2500)) {
        submitted = true;
        break;
      }
    }
    if (!submitted) {
      throw new Error('Filled credentials but could not tap login / Sign in.');
    }
  });

  await driver.pause(6500);
  console.log('[Team Hub E2E] Email/password submit completed.');
  return true;
}
