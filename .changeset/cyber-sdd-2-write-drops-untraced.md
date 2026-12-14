---
"cyber-sdd-2": patch
---

`code-controller`'s Write removes a design criterion's entry from the realization's `## Untraced` list when it writes that criterion's collaboration graph, so `check:trace` no longer fails on a criterion both graphed and listed.
