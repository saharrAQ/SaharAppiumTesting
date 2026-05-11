# Playwright MCP (`@playwright/mcp`)

**Installed version:** pinned in repo root `package.json` → **`devDependencies["@playwright/mcp"]`**.  
Authoritative drift-proof doc: **`node_modules/@playwright/mcp/README.md`** (Tools section).

**Cursor wiring:** `.cursor/mcp.json`:

- **`playwright`** — primary Chrome automation (`--browser chrome`).
- **`playwright-second`** — second automated Chrome (**`--isolated`**) so a parallel agent/session does not share the primary persistent profile.

If you mean Playwright already driving a browser and you want a **second** Google Chrome flow: a **second manual Chrome window** is fine; a **second automated** flow usually needs **its own browser context** (`--isolated`, distinct **`--user-data-dir`**) or **another MCP server instance** (`playwright-second`) so sessions do not collide.

**First browser launch:** install browsers if prompted:

```powershell
cd <repo-root>
npx playwright install chrome
```

Optional `args` in `mcp.json`: `--headless`, `--caps network,storage,testing`, `--viewport-size 1280x720`, etc.

---

## Core automation (default)

| Tool | Role |
|------|------|
| `browser_navigate` | Load `url` |
| `browser_navigate_back` | History back |
| `browser_click` | `target` ref from **`browser_snapshot`** |
| `browser_type` | Type into field (`submit` optional) |
| `browser_fill_form` | Batch form fill |
| `browser_select_option` | Dropdown |
| `browser_hover` / `browser_drag` / `browser_drop` | Pointer / file drop |
| `browser_press_key` | Keyboard |
| `browser_snapshot` | **Locate elements** via accessibility refs |
| `browser_take_screenshot` | Evidence only |
| `browser_console_messages` | Debug logs |
| `browser_network_requests` / `browser_network_request` | Network forensics |
| `browser_wait_for` | Delay / wait text |
| `browser_handle_dialog` | Alert/confirm/prompt |
| `browser_resize` | Window geometry |
| `browser_evaluate` | In-page JS function |
| `browser_run_code_unsafe` | Full Playwright **`page`** (**unsafe**) |
| `browser_tabs` | Multi-tab **`list`/`new`/`close`/`select`** |
| `browser_close` | Close session/page |

## `--caps=<csv>` bundles

Examples: `--caps=config,network,storage,devtools,pdf,vision,testing`

| Capability | Tools (high level) |
|------------|---------------------|
| `config` | `browser_get_config` |
| `network` | `browser_route*` , `browser_network_state_set` |
| `storage` | `browser_cookie_*`, `browser_*storage_*`, storage state export/import |
| `devtools` | highlight, annotate, tracing, video chapter |
| `pdf` | `browser_pdf_save` |
| `vision` | coordinate clicks / mouse gestures |
| `testing` | `browser_verify_*`, `browser_generate_locator` |

## Harri-oriented usage

1. Navigate employer URL **from `.env`** / case text (never guessed).
2. After auth, **`browser_snapshot`** → interact via returned element refs (not screenshots).
3. Dual-role flows: **`browser_tabs`** → employee URL second tab before cross-checking assertions.
