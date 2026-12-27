---
"cyber-sdd": patch
---

Fix `update` of a use case field with no state, which wrote a record entry that `check` then refused, so the spec could not be recorded ready.
