---
"cyber-sdd-2": patch
---

`select.mjs --trace` with no feature key checks every design spec under `.agents/spec/`, each against its own realization, and `check:trace` runs it so. A spec with no realization fails on each criterion in force, and a realization section that holds no edge is a problem of its own, even when its criterion is listed under `## Untraced`. `select.mjs --trace <feature>` still checks one spec.
