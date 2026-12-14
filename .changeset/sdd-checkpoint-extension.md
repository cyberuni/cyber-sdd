---
"cyber-sdd-2": minor
---

`/sdd save` and `/sdd resume` now redirect to `/repobuddy:checkpoint save|resume`. The SDD logic they need moved into a `checkpoint.extensions` reference, and the `sdd` skill's description no longer claims save or resume.
