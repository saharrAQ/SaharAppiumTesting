# CLAUDE.md — Harri Agentic Testing (Claude / Cursor agents)

Treat this repo as an **executor workspace** for **Harri QA**: test cases are driven by agents using **MCP** (e.g. **Playwright** for web, **Appium** for Team Hub / mobile) so flows run against real UIs end to end.

By default, treat browser-oriented asks as suitable for **Playwright MCP** unless the case clearly targets mobile or another stack.

## Authority order

1. User message (unless `explain only` / `don't execute`).
2. **Always-applied** Cursor rules under `.cursor/rules/` (`prompts-as-test-cases-mcp.mdc`, `autonomous-execution.mdc`, `playwright-mcp.mdc`, `team-hub-test-session.mdc`, …).
3. **Agents**: `.cursor/agents/Testing-Agent.md` (+ orchestrator).
4. **Skills**: `.cursor/skills/harri/**/SKILL.md` before blindly calling MCP tools.

## What lives in this repository

- **Rules** — persistent agent guidance (Cursor rules) so runs stay consistent and safe.
- **Skills** — reusable procedures under `.cursor/skills/` (especially `harri/`) for login, navigation, and similar automation.
- **Knowledge** — product reference under `knowledge/harri/` (modules, flows, terminology, URLs, test data notes).
- **Agents** — definitions that combine rules + skills + knowledge to run the cases you provide.
- **MCP servers** — under `mcps/`; Cursor wiring in `.cursor/mcp.json` (project-level; merged with global config).

Harri employer/employee URLs and credentials live in **`.env`** (never commit). Read the smallest useful slice of **`knowledge/harri/`** per task.

## Configuration

Copy **`.env.example`** → **`.env`** and set at least:

- **`HARRI_EMPLOYER_URL`** — base URL for your Harri environment
- **`HARRI_EMPLOYER_EMAIL`** / **`HARRI_EMPLOYER_PASSWORD`** — test account credentials
- **`HARRI_DEFAULT_BRAND`** — default brand/location for tests

Add Appium / Team Hub variables from **`.env.example`** when running Android flows.

## Where to look next

| Area | Location |
| --- | --- |
| **Testing agent** (knowledge + skills + behavior) | [`.cursor/agents/Testing-Agent.md`](./.cursor/agents/Testing-Agent.md) |
| **Parallel testing orchestrator** | [`.cursor/agents/Parallel-Testing-Orchestrator-Agent.md`](./.cursor/agents/Parallel-Testing-Orchestrator-Agent.md) |
| **Scenario routing** (intent → first doc) | [`knowledge/harri/scenario-routing.md`](./knowledge/harri/scenario-routing.md) |
| **Environment** | `.env` |
| Harri automation skills | `.cursor/skills/harri/` |
| Harri product knowledge | `knowledge/harri/` |

See [`knowledge/harri/README.md`](./knowledge/harri/README.md) for how the knowledge tree is organized.

## MCP tools

- **Playwright**: tool reference → [`mcps/user-Playwright/tools/README.md`](./mcps/user-Playwright/tools/README.md). Read it before **`mcp__playwright__*`** / **`mcp__playwright-second__*`** calls. Do not raise **`page.setDefaultTimeout`** / **`setDefaultNavigationTimeout`** inside **`browser_run_code_unsafe`** without an explicit user ask — see [`.cursor/rules/playwright-mcp-timeouts.mdc`](./.cursor/rules/playwright-mcp-timeouts.mdc).
- **Appium / Team Hub**: [`mcps/user-appium/README.md`](./mcps/user-appium/README.md), capabilities in [`mcps/user-appium/capabilities.json`](./mcps/user-appium/capabilities.json).

## Execution defaults

- **Browser Harri flows**: resolve brand from case or `.env`; login per auth skill; navigate via menus unless URLs are explicitly approved.
- **Team Hub**: no logout flows; **`Later`** on update dialogs; **`appium:noReset`** semantics — see **`team-hub-test-session.mdc`**.

## Reporting

Report with **PASS / FAIL / INCONCLUSIVE / SKIPPED**, verbatim assertions where wording matters, **Decisions made**, blockers; honor CSV columns when merging suite results.
