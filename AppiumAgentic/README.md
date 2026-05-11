# Harri Agentic Testing

**Folder name:** the canonical checkout directory is **`HarriAgenticTesting`**. If your path is still `Desktop\AppiumMCP`, quit Cursor (or close the workspace), rename the folder, then reopen—it cannot be renamed while the IDE holds locks on files.

Overview of this workspace: Cursor-driven **agentic QA** against Harri surfaces. Primary execution uses **browser automation** via **Playwright MCP** (`mcps/user-Playwright`). **Android Team Hub** coverage uses **Appium MCP** (`mcps/user-appium`) and optional `npm run test:*` scripts for regression.

Execution is **not** “one CLI to rule them all”: open this repo in **Cursor**, connect MCP servers, attach knowledge, then let **`Testing-Agent.md`** orchestrate scenarios (prompts-as-test cases or CSV rows under `test-cases/`).

## Environment

1. **`./.env`** (copy from `.env.example` if you do not already have one) — set at minimum:
   - `HARRI_EMPLOYER_URL`, `HARRI_EMPLOYER_EMAIL`, `HARRI_EMPLOYER_PASSWORD`, `HARRI_DEFAULT_BRAND`
   - For employee-vs-employer flows: **`HARRI_EMPLOYEE_URL`** (second browser tab pattern — see `.cursor/agents/Testing-Agent.md`)
2. For **Appium / Team Hub scripts** (optional): `ANDROID_HOME`, `ANDROID_SDK_ROOT`, `ANDROID_UDID`; Appium listens on **`127.0.0.1:4723`** unless overridden. Team Hub regressions (`npm run test:teamhub-*`), **harri-employer-punch-adjust**, and **`automation.session.config.js`** read **`./.env`** when variables are unset in the shell (shell wins — same rule as **`loadDotEnvOptional`**).

## MCP layout

**Project file:** **`.cursor/mcp.json`** (merged with `~/.cursor/mcp.json`; project wins when server names collide).

| MCP server ID | Command (see file for interpolation) |
|---------------|--------------------------------------|
| **`harri-appium`** | `node …/mcps/user-appium/index.js` + optional **`envFile`** `/.env` |
| **`playwright`** | `node …/node_modules/@playwright/mcp/cli.js` (Chrome args in config) |

Reload MCP in Cursor after edits.

| Path | Role |
|------|------|
| `mcps/user-Playwright/` | Tool catalog snapshot: **`tools/README.md`**. |
| `mcps/user-appium/` | Appium server (`npm run mcp`). |

## Knowledge map

```
knowledge/harri/
├── application-overview.md   # Entry: product pillars
├── scenario-routing.md     # Which README for which ask
├── mobile-team-hub-android.md
└── (add modules: attendance, scheduling, payrun, …)
```

Agents must **narrow read**: routing doc → topic file → skills under `.cursor/skills/harri/`.

## Test cases / artifacts

- **CSV suites**: `test-cases/` — column contract in template + `Testing-Agent.md`.
- **Screenshots**: `test-cases/screenshots/` (MCP **`appium-mcp`** subfolder, manual runs).
- Existing Node regressions still write some artifacts under **`screenshots/`** (see `package.json` scripts).

## Cursor rules tuning

Harri MCP behavior is enforced by selectable rules:

- **`prompts-as-test-cases-mcp.mdc`** ships with `alwaysApply: false` — enable it (**alwaysApply: true**) in pure QA workspaces if you truly want **every prompt** executor-grade unless opting out (`explain only`, `don't execute`).


Regression helpers only (`package.json`): `npm run test:teamhub-*`, `npm run mcp`. **Default Harri QA path is MCP/browser**, not npm.

See **`CLAUDE.md`** for model-specific reminders and **`.cursor/agents/`** for procedure.
