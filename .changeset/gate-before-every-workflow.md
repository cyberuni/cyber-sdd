---
"cyber-sdd-2": minor
---

`/sdd:sdd` runs no workflow until every set a change touched has passed its gate: the spec set after `spec`'s Write for a new feature, an update, a repair after a missed need, a deprecation, or a deletion, and, for a direct edit of the code, `code`'s Reconcile and gate before `implement` carries it up. A set whose gate fails runs no workflow, and its findings go to the Council. Building before the spec is ready is now a spike: throwaway code outside any workflow, whose findings go to the spec; the default `sdd.explore-method` says so.
