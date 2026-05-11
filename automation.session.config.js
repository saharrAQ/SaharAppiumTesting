/**
 * WebdriverIO / client session defaults (not Appium server config).
 * Appium CLI reserves `appium.config.js` — keep this filename distinct.
 * Override with env: ANDROID_APP, APPIUM_HOST, APPIUM_PORT, ANDROID_DEVICE_NAME
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadDotEnvOptional } from './AppiumAgentic/utils/load-env.js';
import { getUa2StabilityCaps } from './AppiumAgentic/utils/appium-uiautomator2-resilience.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
loadDotEnvOptional(__dirname);

export const appiumDefaults = {
  hostname: process.env.APPIUM_HOST ?? '127.0.0.1',
  port: Number(process.env.APPIUM_PORT ?? 4723),
  path: '/',
  capabilities: {
    platformName: 'Android',
    'appium:automationName': 'UiAutomator2',
    'appium:deviceName': process.env.ANDROID_DEVICE_NAME ?? 'Android Emulator',
    ...getUa2StabilityCaps(),
    ...(process.env.ANDROID_APP ? { 'appium:app': process.env.ANDROID_APP } : {}),
  },
};
