---
"cyber-sdd-2": patch
---

`rules.mjs renumber` and `rules.mjs remove --successor` now rewrite `sdd.decided-by` items that cite the statement, as they rewrite `sdd.from` and `sdd.serves`, instead of refusing. An item that names a decision is left as written.
