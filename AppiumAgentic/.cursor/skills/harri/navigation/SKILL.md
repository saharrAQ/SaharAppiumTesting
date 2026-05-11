---
name: harri-navigation
description: Menu-first traversal of employer portal; minimizes brittle deep-links unless scenario demands URL hops.
---

# Harri navigation (Employer portal)

Defaults:

1. Expand primary navigation from the persisted shell UI (exact labels drift by module—consult live DOM + **`knowledge/harri`** module docs).
2. Prefer **breadcrumb back** navigation over reloading base URLs unless recovering from faults.
3. After major transitions, pause for hydration + network idle (Playwright MCP wait primitives) before clicking nested actions.
4. Log **Decisions made** when choosing alternate paths (e.g. overflow menus vs inline actions).

Do **not** hand-craft undocumented deep URLs for production tenants unless README/case expressly allows it—those links rot across builds.
