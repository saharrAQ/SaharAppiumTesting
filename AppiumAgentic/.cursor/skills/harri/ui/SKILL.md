---
name: harri-ui-assertions-timeouts
description: Waits, screenshots, modal handling patterns for flaky Harri web builds under Playwright MCP.
---

# Harri UI playbook

- Prefer **explicit text / role assertions** tied to wording in acceptance criteria (`Testing-Agent.md` verbatim rule).
- **Timeouts**: seed with sensible defaults (~15–30s for heavy grids); extend when network trace shows sluggish APIs—note in **Decisions made**.
- **Modals/toasts**: close or acknowledge blockers deterministically before continuing; screenshot when unsure.
- **Artifacts**: PNG under `test-cases/screenshots/playwright/` with names like `{case_id}__stepNN.png`.

Team Hub tablet flows remain governed by **`team-hub-test-session.mdc`** + `knowledge/harri/mobile-team-hub-android.md`.
