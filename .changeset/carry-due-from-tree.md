---
"cyber-sdd": patch
---

A `carry` run now reads which statements to grade and build from the tree at each step, so a spec edited by hand, a commit made in the middle of a run, and a second change of the code no longer skip the readiness step. `carry start` takes `--since <rev>` for code committed with or before its spec.
