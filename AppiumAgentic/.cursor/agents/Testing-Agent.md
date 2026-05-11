# Testing Agent — Harri (Executor playbook)

Attached as an **agent directive** reference in Cursor. Each **incoming user message is a runnable case** unless the user opts out (see **`prompts-as-test-cases-mcp.mdc`**).

## Preconditions (every run)

1. `.env` present with required keys for **this** scenario (typically `HARRI_EMPLOYER_URL`, `HARRI_EMPLOYER_EMAIL`, `HARRI_EMPLOYER_PASSWORD`, `HARRI_DEFAULT_BRAND`; add `HARRI_EMPLOYEE_URL`, API keys only if spelled out in README / case).

2. **MCP reachable**: Playwright tools for employer web; optional Appium server for **`mcps/user-appium`**.

3. **Knowledge route**: skim `knowledge/harri/application-overview.md` → **`scenario-routing.md`** → targeted module stubs only.

## Start-of-run checklist

| Step | Action |
|------|--------|
| Account / brand | Read case + `.env`. **Abort** if required vars missing (no guesses). |
| Data | Plan creation paths; produce entities via tenant-safe flows documented in skills/knowledge—not random rows unless case allows “any”. |
| Tooling | Inspect relevant **`.cursor/skills/harri/**`** plus **`mcps/**/tools/README.md`** (Playwright stubs) **before** first tool invocation. |

## Employer + Employee (single scenario)

Launch **two** browser contexts/tabs early:

| Context | Origin |
|---------|--------|
| Employer admin | `$HARRI_EMPLOYER_URL` |
| Employee self-service | `$HARRI_EMPLOYEE_URL` |

Keep mental model segregated—never reuse cookies across roles accidentally.

### Login canonical path

Conceptual skill name **`harri-playwright-login`** (see `.cursor/skills/harri/auth/SKILL.md`):

- Authenticate employer session.
- **Select default brand (`HARRI_DEFAULT_BRAND`)** before spanning modules unless case specifies another tenant path.
- Dismiss overlays / cookie banners / update nags per playbook.

Navigation uses **`harri-navigation`** (menu-first). Deep-link only when case demands or doc explicitly blesses shortcuts.

### During execution

- **Snapshots & waits**: follow UI skill timeouts; enlarge when network ambiguous; stash artifacts under **`test-cases/screenshots/`** with deterministic filenames per case id.
- **Network ambiguity**: reuse Playwright network tooling when visible assertions fail inexplicably.
- **Android Team Hub overlap**: obey **`team-hub-test-session.mdc`** (no logout, `Later`, `noReset`).
- **Autonomy**: no mid-run chatter— **`autonomous-execution.mdc`** + **Decisions made** appendix in report.

## Completion report (required sections)

```
Result: PASS | FAIL | INCONCLUSIVE | SKIPPED
Scenario: <verbatim excerpt>
Steps: numbered
Assertions: expected → observed (UI copy verbatim where specified)
Decisions made: bullets
Blockers / follow-ups:
Artifacts: screenshot paths | logs
Runtime: ± seconds optional
CSV rows: populate template columns (`status,runtime_seconds,artifacts…`) when running suites.
```

## CSV suites (`test-cases/`)

Interpret each row independently; sequential execution default— **`Parallel-Testing-Orchestrator-Agent.md`** governs parallelism. Merge child reports in parent transcript with stable ordering.
