/**
 * Shared UiAutomator2 / Appium client stability helpers for WebdriverIO Team Hub flows.
 *
 * Env hints:
 * - APPIUM_NEW_COMMAND_SECONDS — idle shutdown guard (seconds, default 420)
 * - APPIUM_ADB_EXEC_TIMEOUT_MS — adb command budget (default 120_000)
 * - APPIUM_UA2_SERVER_LAUNCH_TIMEOUT_MS — UiAutomator2 server boot (default 120_000)
 * - TEAMHUB_UA2_SESSION_MAX_ATTEMPTS — full driver reopen attempts on UA2 crash (default 2)
 * - TEAMHUB_UA2_SESSION_RETRY_MS — backoff before reopen (default 2200)
 * - APPIUM_ACTION_MAX_RETRIES — non-instrumentation action retries (default 3)
 * - APPIUM_ACTION_RETRY_DELAY_MS — delay between those retries (default 650)
 */
import { remote } from 'webdriverio';

/** @param {string} name @param {number} fallback */
function envInt(name, fallback) {
  const raw = process.env[name];
  if (raw === undefined || raw === '') return fallback;
  const n = Number.parseInt(raw, 10);
  return Number.isFinite(n) ? n : fallback;
}

/**
 * Capability fragment to merge into any Android UiAutomator2 session.
 */
export function getUa2StabilityCaps() {
  return {
    'appium:newCommandTimeout': envInt('APPIUM_NEW_COMMAND_SECONDS', 420),
    'appium:adbExecTimeout': envInt('APPIUM_ADB_EXEC_TIMEOUT_MS', 120_000),
    'appium:uiautomator2ServerLaunchTimeout': envInt(
      'APPIUM_UA2_SERVER_LAUNCH_TIMEOUT_MS',
      120_000,
    ),
  };
}

export function getAppiumClientOptions() {
  return {
    hostname: process.env.APPIUM_HOST ?? '127.0.0.1',
    port: Number(process.env.APPIUM_PORT ?? 4723),
    path: '/',
  };
}

/**
 * Standard Team Hub foreground session (existing install, noReset).
 * @param {object} p
 * @param {string} p.udid
 * @param {string} p.appPackage
 * @param {string} p.appActivity
 * @param {Record<string, unknown>} [p.capabilityOverrides]
 */
export function buildTeamHubAndroidCaps({
  udid,
  appPackage,
  appActivity,
  capabilityOverrides = {},
}) {
  return {
    platformName: 'Android',
    'appium:automationName': 'UiAutomator2',
    'appium:udid': udid,
    'appium:noReset': true,
    'appium:appPackage': appPackage,
    'appium:appActivity': appActivity,
    ...getUa2StabilityCaps(),
    ...capabilityOverrides,
  };
}

export async function openTeamHubRemote({ udid, appPackage, appActivity, capabilityOverrides }) {
  return remote({
    ...getAppiumClientOptions(),
    capabilities: buildTeamHubAndroidCaps({
      udid,
      appPackage,
      appActivity,
      capabilityOverrides,
    }),
  });
}

/** @param {unknown} err */
export function isInstrumentationProcessError(err) {
  const m = String((err && typeof err === 'object' && 'message' in err && err.message) || err);
  return (
    /instrumentation process is not running/i.test(m) ||
    /cannot be proxied to UiAutomator2 server/i.test(m) ||
    /could not proxy command to the remote server/i.test(m) ||
    /ECONNREFUSED[^\n]*8200/i.test(m) ||
    /socket hang up/i.test(m)
  );
}

export function transientAutomationError(err) {
  if (isInstrumentationProcessError(err)) return false;
  const m = String((err && typeof err === 'object' && 'message' in err && err.message) || err);
  return (
    /timeout/i.test(m) ||
    /stale element/i.test(m) ||
    /not clickable/i.test(m) ||
    /still not displayed/i.test(m)
  );
}

export function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

/** Safe teardown — UA2 crashes often make deleteSession throw. */
export async function safeDeleteSession(driver) {
  if (!driver) return;
  try {
    await driver.deleteSession();
  } catch {
    /* session may already be dead */
  }
}

/**
 * Log current activity after a labelled transition (helps debug partial flows like EmployeeSelector).
 * @param {import('webdriverio').Browser} driver
 */
export async function logActivityTransition(driver, stageLabel) {
  try {
    const act = await driver.getCurrentActivity();
    console.log(`[Team Hub UA2] "${stageLabel}" → activity=.${String(act)}`);
    return String(act ?? '');
  } catch (err) {
    console.warn(`[Team Hub UA2] "${stageLabel}" → activity unreadable: ${err?.message}`);
    throw err;
  }
}

/** Pre-flight ping; throws through if instrumentation is unreachable. */
export async function ensureUa2Healthy(driver, stageLabel) {
  await logActivityTransition(driver, `[health] ${stageLabel}`);
}

/**
 * Re-run transient actions (not full UA2 teardown). Instrumentation faults bubble out for session retry.
 */
export async function withActionRetries(tag, fn, options = {}) {
  const retries = Math.max(
    1,
    options.retries ??
      envInt('APPIUM_ACTION_MAX_RETRIES', 3),
  );
  const delayMs =
    options.delayMs ?? envInt('APPIUM_ACTION_RETRY_DELAY_MS', 650);
  let lastErr;
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (e) {
      lastErr = e;
      if (isInstrumentationProcessError(e)) throw e;
      const again = transientAutomationError(e) && i < retries - 1;
      console.warn(`[retry "${tag}"] ${i + 1}/${retries} — ${String(e?.message ?? e)}`);
      if (!again) throw e;
      await sleep(delayMs);
    }
  }
  throw lastErr;
}

/**
 * Run workflow with automatic fresh WebDriver session after UiAutomator2 instrumentation loss.
 *
 * Always closes driver in finally; on success caller returns normally after workflow completes.
 *
 * @param {object} cfg
 * @param {string} cfg.udid
 * @param {string} cfg.appPackage
 * @param {string} cfg.appActivity
 * @param {Record<string, unknown>} [cfg.capabilityOverrides]
 * @param {(driver: import('webdriverio').Browser) => Promise<void>} workflow
 */
export async function executeWithUa2Recovery(cfg, workflow) {
  const maxAttempts = Math.max(
    1,
    envInt('TEAMHUB_UA2_SESSION_MAX_ATTEMPTS', 2),
  );
  const backoffMs = envInt('TEAMHUB_UA2_SESSION_RETRY_MS', 2200);
  /** @type {unknown} */
  let lastFailure;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    let driver;
    try {
      driver = await openTeamHubRemote(cfg);
      console.log(
        `[Appium] Driver session opened (attempt ${attempt}/${maxAttempts}) udid=${cfg.udid}`,
      );
      await workflow(driver);
      return;
    } catch (err) {
      lastFailure = err;
      console.warn(
        `[Appium] Session attempt ${attempt}/${maxAttempts} failed: ${String(err?.message ?? err)}`,
      );
    } finally {
      await safeDeleteSession(driver);
    }

    const reopen =
      lastFailure !== undefined &&
      isInstrumentationProcessError(lastFailure) &&
      attempt < maxAttempts;
    if (reopen) {
      console.warn(
        `[Appium] UiAutomator2 instrumentation fault — fresh session after ${backoffMs}ms backoff…`,
      );
      await sleep(backoffMs);
      continue;
    }
    throw lastFailure instanceof Error
      ? lastFailure
      : new Error(String(lastFailure ?? 'unknown error'));
  }
}
