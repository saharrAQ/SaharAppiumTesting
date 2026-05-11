/** Team Hub Android package / splash activity (tablet). */
export const TEAMHUB_APP_PACKAGE = 'com.harri.hub';
export const TEAMHUB_APP_ACTIVITY =
  '.launcher.compose.splash.SplashScreenActivity';

/**
 * Ensure Team Hub is the **foreground** package (recover from launcher hijack after PIN, etc.).
 * @param {import('webdriverio').Browser} driver
 */
export async function assertTeamHubInForeground(driver, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const current = await driver.getCurrentPackage().catch(() => '');
    if (current === TEAMHUB_APP_PACKAGE) return;
    await driver.activateApp(TEAMHUB_APP_PACKAGE).catch(() => {});
    await driver.pause(900);
  }
  const last = await driver.getCurrentPackage().catch(() => '');
  throw new Error(
    `Expected ${TEAMHUB_APP_PACKAGE} in foreground; last package="${last}" (${timeoutMs}ms).`,
  );
}
