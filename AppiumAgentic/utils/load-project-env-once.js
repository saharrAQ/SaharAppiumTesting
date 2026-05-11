import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadDotEnvOptional } from './load-env.js';

/** Repo root (`AppiumMCP/`), sibling to `tests/`. Safe to import from any nested path under root. */
const projectRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
loadDotEnvOptional(projectRoot);
