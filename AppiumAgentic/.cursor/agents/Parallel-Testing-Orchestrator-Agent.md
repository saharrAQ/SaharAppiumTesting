# Parallel Testing Orchestrator — Harri

Purpose: Coordinate **bulk / parallel** MCP-driven cases without fragmenting tenant ownership.

## Defaults

| Mode | Behaviour |
|------|-----------|
| Sequential | One fresh sub-task (or Cursor **Task**/sub-agent) **per CSV row**; proceed only after PASS/FAIL/INCONCLUSIVE. Baseline mode. |

| Parallel | Allowed only when workloads are isolated (read-only dashboards, disjoint seeds) and rate limits permit. Never parallelize conflicting tenant writes unless the sheet declares dependencies and isolation rules. |

## Contract

Parent agent:

1. Splits **`test-cases/*.csv`** into a ordered queue.
2. Spawns executor with **`Testing-Agent.md`** playbook + hydrated `.env`. Row overrides live in CSV columns described in **`test-cases/suites/README.md`**.
3. Accumulates **Result**, runtime, screenshot paths under **`test-cases/screenshots/`**.
4. Optionally emits aggregated markdown summary for reviewers.
