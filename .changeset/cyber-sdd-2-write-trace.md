---
"cyber-sdd-2": patch
---

`code-controller`'s Write now runs `select.mjs --trace <feature>` beside its `--check` and fixes each problem before it returns, so every criterion in force has a collaboration graph or an `## Untraced` entry in any project that uses SDD, not only where verify runs `check:trace` (root spec R254).
