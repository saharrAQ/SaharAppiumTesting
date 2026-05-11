import fs from 'node:fs';
import path from 'node:path';

/** Avoid re-parsing the same `.env` path when multiple entrypoints load it. */
const loadedEnvDirs = new Set();

/**
 * Lightweight `.env` reader (no `dotenv` dependency). Does not override existing `process.env` keys.
 * @param {string} dotEnvDirectory — directory containing `.env`
 */
export function loadDotEnvOptional(dotEnvDirectory) {
  const abs = path.resolve(dotEnvDirectory);
  if (loadedEnvDirs.has(abs)) return;
  loadedEnvDirs.add(abs);

  const p = path.join(abs, '.env');
  if (!fs.existsSync(p)) return;
  let text;
  try {
    text = fs.readFileSync(p, 'utf8');
  } catch {
    return;
  }
  for (let line of text.split(/\r?\n/)) {
    const hash = line.indexOf('#');
    if (hash >= 0) line = line.slice(0, hash);
    line = line.trim();
    if (!line) continue;
    const eq = line.indexOf('=');
    if (eq <= 0) continue;
    const key = line.slice(0, eq).trim();
    if (!/^([A-Za-z_][A-Za-z0-9_]*)$/.test(key)) continue;
    let v = line.slice(eq + 1).trim();
    if (
      (v.startsWith('"') && v.endsWith('"')) ||
      (v.startsWith("'") && v.endsWith("'"))
    ) {
      v = v.slice(1, -1);
    }
    if (process.env[key] === undefined) process.env[key] = v;
  }
}
