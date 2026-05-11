import { remote } from 'webdriverio';
import { appiumDefaults } from '../../automation.session.config.js';
import { getCapabilitiesPreset } from './appium-capabilities-preset.js';

/** @type {import('webdriverio').Browser | null} */
let session = null;

/**
 * @param {{ appPath?: string }} [opts]
 */
export async function startSession(opts = {}) {
  if (session) {
    await endSession();
  }

  const presetName = process.env.APPIUM_CAPABILITIES_PRESET?.trim() ?? '';
  const presetCaps = presetName ? getCapabilitiesPreset(presetName) : {};

  /** @type {Record<string, unknown>} */
  const capabilities = {
    ...appiumDefaults.capabilities,
    ...presetCaps,
    ...(process.env.ANDROID_UDID ? { 'appium:udid': process.env.ANDROID_UDID } : {}),
    ...(process.env.ANDROID_DEVICE_NAME
      ? { 'appium:deviceName': process.env.ANDROID_DEVICE_NAME }
      : {}),
    ...(process.env.ANDROID_PLATFORM_VERSION
      ? { 'appium:platformVersion': process.env.ANDROID_PLATFORM_VERSION }
      : {}),
    ...(process.env.ANDROID_APP ? { 'appium:app': process.env.ANDROID_APP } : {}),
  };

  const app =
    opts.appPath ??
    (typeof capabilities['appium:app'] === 'string' ? capabilities['appium:app'] : undefined);
  const hasInstalledApp =
    typeof capabilities['appium:appPackage'] === 'string' &&
    typeof capabilities['appium:appActivity'] === 'string';

  if (!app && !hasInstalledApp) {
    throw new Error(
      'No app: set ANDROID_APP or pass appPath for an APK, or use preset android_teamhub_installed (appPackage+appActivity), or set appium:app / package+activity in capabilities.json.',
    );
  }

  session = await remote({
    ...appiumDefaults,
    capabilities: {
      ...capabilities,
      ...(app ? { 'appium:app': app } : {}),
    },
  });
  return session;
}

export function getSession() {
  if (!session) {
    throw new Error('No active Appium session. Call launch_app first.');
  }
  return session;
}

export async function endSession() {
  if (session) {
    try {
      await session.deleteSession();
    } finally {
      session = null;
    }
  }
}
