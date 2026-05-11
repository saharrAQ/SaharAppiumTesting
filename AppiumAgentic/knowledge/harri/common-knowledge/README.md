# Common knowledge

Cross-cutting **Harri** topic docs that apply **across modules**, so agents can find them without guessing a single module folder.

**Start here for orientation:** [Application overview — Common knowledge (WFM)](../application-overview.md#common-knowledge-wfm) (short BD/BW definitions and module map). Use the table below when a scenario needs **deeper** cross-cutting detail (API shape, validation checklists, brand context).

## Topics

| Topic | Doc |
| --- | --- |
| **Test setup via Settings** — if a test needs configuration that only exists after **Settings** (or admin) work, **create or edit it there** instead of only searching the feature under test for a lucky match | [test-setup-via-settings](./test-setup-via-settings.md) |
| **Business day (BD)** — brand settings source, API fields, `brand_id` / parent-brand behavior, Schedule/Timesheet alignment, **overnight shift** (BD → next BD, not midnight-only), **common mistake** (do not default to e.g. 10pm–6am without BD alignment), agent checklist | [business-day-configuration](./business-day-configuration.md) |
| **Account brand hierarchy** — tree types (GP5–GP1, Enterprise, Children), org vs operational locations, Enterprise as a site, location-filter rules (parent vs children) | [account-brand-hierarchy](./account-brand-hierarchy.md) |

Add new files to this folder when a concept is **shared** by multiple WFM areas; keep **module-specific** procedures under `knowledge/harri/<module>/`.
