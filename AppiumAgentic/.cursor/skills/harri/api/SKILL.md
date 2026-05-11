---
name: harri-api-integration
description: Optional REST/integration hooks when CSV/case mandates API setup (keys in .env, never hard-coded secrets).
---

# Harri APIs (integration helper)

Used only when **README**, **Testing-Agent** row, or product doc demands API-side setup—browser-first otherwise.

ENV patterns (populate `.env`; document addition in **`README.md`** when adding new keys):

- Service tokens / PATs per environment.
- Dedicated base URLs if distinct from `$HARRI_EMPLOYER_URL`.

Operational rules:

1. Rotate keys outside chat logs; cite variable **names**, not values.
2. Prefer idempotent helpers (HEAD/GET probes before POST bursts).
3. Record **Decisions made** when skipping API precondition because sandbox lacks scope.
