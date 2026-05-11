# Harri — knowledge base

This folder is part of the **agentic-testing** project: an agentic QA platform for Harri’s applications (see the repository root `[README.md](../../README.md)`).

Use this tree to hold **module-level documentation**: product concepts, user flows, terminology, URLs, test data notes, and anything agents or humans need beyond what lives in `.cursor/skills/`.

- **Skills** (automation how-tos): `.cursor/skills/harri/<module>/…` — e.g. login, navigation; **scheduling** automation lives under `knowledge/harri/scheduling/` instead.
- **Knowledge** (explanations and reference): `knowledge/harri/<module>/…` plus `knowledge/harri/common-knowledge/` for cross-cutting topics (see [common-knowledge/README](./common-knowledge/README.md)).

## How to read knowledge (agents)

**Do not** open random topic files under `knowledge/harri/` until you know which module applies. Follow this order so you load **only what the scenario needs**:

1. [application-overview.md](./application-overview.md) — Map the test to a pillar/module and see where docs live. Read this **once** per run (or when the scenario changes modules). For **cross-cutting** topics (e.g. **business day** semantics — overnight boundaries, Schedule/Timesheet alignment, API checklist), open [common-knowledge/](./common-knowledge/README.md) and the linked topic file when the scenario depends on it.
2. [scenario-routing.md](./scenario-routing.md) — Intent → first doc: login, shell, create employee, by-area first stop, and pointers to each module README’s topic table. Use it to avoid browsing every folder before you know the scenario.
3. **Exactly one module README** — Open `knowledge/harri/<module>/README.md` for the module you chose (e.g. [scheduling/README.md](./scheduling/README.md), [core-hr/README.md](./core-hr/README.md)). It routes scenarios to specific files and sections.
4. **Only the topic files (or anchors) that README lists** for your test — e.g. shift work → `shift-management.md`, as linked from the scheduling README; do **not** read the whole module unless the README sends you there.

Full testing behavior (account/brand, data creation, skills, MCP) is in `[Testing-Agent.md](../../.cursor/agents/Testing-Agent.md)`.

Add or edit markdown files under each module folder as needed; there is no required filename beyond what helps you navigate (e.g. `README.md`, `overview.md`, `glossary.md`).
