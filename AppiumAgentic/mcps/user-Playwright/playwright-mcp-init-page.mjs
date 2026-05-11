/**
 * Playwright MCP `--init-page` hook (see `mcps/user-Playwright/tools/README.md` and `.cursor/mcp.json`).
 *
 * Sets page-level defaults so `browser_run_code` snippets that use raw
 * `page.locator(...).fill()` etc. honor the same limits as built-in tools
 * (`--timeout-action` / `--timeout-navigation`).
 *
 * Keep these numbers aligned with the `Playwright` server args in mcp.json.
 *
 * **Do not raise these globally from `browser_run_code`.** Agents should not call
 * `page.setDefaultTimeout` / `setDefaultNavigationTimeout` with larger values—use
 * `browser_wait_for`, per-locator `{ timeout }`, or fix selectors instead.
 * If a snippet must temporarily change defaults, restore them in `finally` to
 * `DEFAULT_ACTION_TIMEOUT_MS` / `DEFAULT_NAVIGATION_TIMEOUT_MS` below.
 */
export const DEFAULT_ACTION_TIMEOUT_MS = 5000;
export const DEFAULT_NAVIGATION_TIMEOUT_MS = 17000;

export default async function playwrightMcpInitPage({ page }) {
  await page.setDefaultTimeout(DEFAULT_ACTION_TIMEOUT_MS);
  await page.setDefaultNavigationTimeout(DEFAULT_NAVIGATION_TIMEOUT_MS);
}
