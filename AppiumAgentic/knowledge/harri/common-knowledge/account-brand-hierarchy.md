# Account brand hierarchy

Cross-cutting reference: how **brands** are arranged in an account **tree**, what **GP** levels are for versus **Enterprise / Children**, and how to **filter by location** without mixing parent and child scope incorrectly. Complements [Application overview — Common knowledge (WFM)](../application-overview.md#common-knowledge-wfm) and [Business day configuration](./business-day-configuration.md) (active brand / `brand_id` context).

---

## Terminology

For an account, the hierarchy of brands is called a **tree**.

---

## Brand types (top → bottom)

Types are ordered from the top of the tree toward operational locations:

**GP5 → GP4 → GP3 → GP2 → GP1 → Enterprise (parent) → Children**

Naming in the product may vary by tenant; **GP** denotes **group** levels used for organization and configuration.

---

## GP levels vs Enterprise and Children

| Layer | Typical role |
| --- | --- |
| **GP5–GP1** | **Organizational** structure: building the tree and **hosting configuration**. Used to group the account for setup and policy-style configuration—not the primary layer for “this restaurant site” day-to-day meaning. |
| **Enterprise (parent) and Children** | **Operational** locations: **restaurant (or site) context** for daily work—**hiring**, **employees in Core HR**, and **WFM and other products** in normal use. |

---

## Enterprise as a selectable location

**Enterprise (parent)** is not only a structural parent: it can be treated as a **normal location**, in the same sense as **Children**, when that site is the intended scope (e.g. selecting it in the shell or scoping work to that brand).

---

## Location filters: Enterprise parent and Children

When a scenario needs data **for one location** and that location is the **Enterprise (parent)**:

- **Do not** select the **Enterprise parent together with its Children** in the same filter (combined selection mis-scopes or duplicates intent).
- **UI pattern:** Parent nodes are usually **expandable**. Inside the expanded group you typically see the **parent row** and **Children** **side by side** as separate filter options. Choose the row that matches the scenario—**either** the enterprise row **or** specific children, **not** parent **and** its children when the goal is a **single** enterprise location.

*(Roll-up reporting “everything under this enterprise” may use different product controls; follow the test case or what the screen offers for that intent.)*

---

## Related

- [Harri navigation — brand switcher](../navigation/harri-employer-navigation.md#select-brand--location-brand-switcher) — Selecting active brand/location in the shell.
- [Business day configuration](./business-day-configuration.md) — `brand_id`, parent vs child in API context, BD per active brand.
- [Common knowledge index](./README.md) — Other cross-cutting topics.
