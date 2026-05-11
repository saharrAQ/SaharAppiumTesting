# Test setup via Settings (do not only search the app)

Cross-cutting rule for **executable test cases** and **automation agents**: when a scenario depends on **configuration that the product stores in Settings** (or equivalent admin surfaces—not the everyday module screen you are testing), **do not** treat “search lists, calendars, or existing records until something looks right” as the primary way to satisfy the test.

## Rule

1. **Identify** what must be true for the assertion to be valid (permissions, effective dates, rules, thresholds, feature flags exposed as configuration—whatever the test assumes).
2. **Find where that state is authored** using **[scenario routing](../scenario-routing.md)** and the relevant **module README** / topic doc for the area under test. If the knowledge base says the value comes from **Settings** (or a similar admin area), **open that path** for the **brand under test** and **create or edit** the configuration so the scenario is **guaranteed**—prefer a **disposable identifier**, **narrow scope**, or **dedicated test window** when the process allows, so shared environments are not overwritten blindly.
3. **Return** to the screen or flow under test and continue.

**Do not** spend the run **only** hunting for pre-existing rows, random dates, or “maybe it is already configured” without confirming **where** that state comes from. If the prerequisite is **Settings-backed**, **configure it** (or abort with a clear note if the UI or API blocks creation).

## Finding the right doc

Exact Settings labels and routes **vary by tenant and product area**. **Do not** invent paths: use **[scenario routing](../scenario-routing.md)** → module README → topic file. Module docs carry the **product-specific** steps; this file only states the **agent behavior**.

## Relation to other guidance

- **[Testing-Agent.md](../../../.cursor/agents/Testing-Agent.md)** — **Create data first** and **never assume existing data** for records you can create through normal product flows; this doc extends that idea to **configuration** that only exists after **Settings** (or similar) work.

## Automation note

Prefer **menu navigation** to Settings unless the test case explicitly asks for a URL. After saving configuration, allow the app to settle (short wait + snapshot) before asserting behavior in the target module.
