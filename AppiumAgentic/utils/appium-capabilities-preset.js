import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const utilsDir = path.dirname(fileURLToPath(import.meta.url));
const presetFile = path.join(utilsDir, '..', 'mcps', 'user-appium', 'capabilities.json');

/** @type {Record<string, Record<string, unknown>> | null | undefined} */
let parsedCache;

function loadAllPresets() {
  if (parsedCache !== undefined) return parsedCache;
  if (!fs.existsSync(presetFile)) {
    parsedCache = null;
    return null;
  }
  try {
    const raw = JSON.parse(fs.readFileSync(presetFile, 'utf8'));
    parsedCache = typeof raw === 'object' && raw !== null ? raw : null;
  } catch {
    parsedCache = null;
  }
  return parsedCache;
}

/**
 * Return a capability fragment from `mcps/user-appium/capabilities.json` for the given key.
 * Skips null / undefined / empty string values. Unknown key → `{}`.
 * @param {string | undefined} presetKey e.g. `android`, `ios`, `general`, `android_teamhub_installed`
 */
export function getCapabilitiesPreset(presetKey) {
  const key = String(presetKey ?? '').trim();
  if (!key) return {};

  const all = loadAllPresets();
  if (!all) return {};

  const block = all[key];
  if (!block || typeof block !== 'object' || Array.isArray(block)) return {};

  /** @type {Record<string, unknown>} */
  const out = {};
  for (const [k, v] of Object.entries(block)) {
    if (v !== null && v !== undefined && v !== '') out[k] = v;
  }
  return out;
}
