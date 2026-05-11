# user-Playwright — Playwright MCP (Harri web)

**Package:** **`@playwright/mcp`** is a **devDependency** in repo root (`npm install`). Cursor loads it via **`.cursor/mcp.json`** (server ids **`playwright`** and **`playwright-second`**).

## Second “Google Chrome” flow (manual vs automated)

If Playwright is already driving a browser and you want a **second** Google Chrome–style flow:

- A **second manual Chrome window** you open yourself is fine; it does not need special wiring.
- A **second automated** flow at the same time needs its **own browser context** or **another MCP server instance** so sessions do not step on each other. Playwright MCP’s default **persistent profile** can only attach to **one** launched instance; parallel automated clients should use **`--isolated`** (in-memory profile) or a **distinct `--user-data-dir`** per instance (see upstream `node_modules/@playwright/mcp/README.md`).

This repo’s **`.cursor/mcp.json`** defines **`playwright-second`** with **`--browser chrome --isolated`** for a ready-made second automated server. In Cursor, pick tools from **`playwright`** vs **`playwright-second`** when you run two agentic browser sessions in parallel. For **one** scenario that needs employer + employee, prefer a **single** MCP server and **`browser_tabs`** (see `tools/README.md`).

Documentation:

- **`tools/README.md`** — Harri tool index (summarized from `@playwright/mcp`; refresh on upgrades).
- **`node_modules/@playwright/mcp/README.md`** — full parameter schemas.

See `.cursor/rules/playwright-mcp.mdc`, `.cursor/agents/Testing-Agent.md`, and `.cursor/skills/harri/*`.
