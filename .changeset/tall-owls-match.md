---
"cyber-sdd-2": patch
---

Test selection now finds tests written with `it.each`, `it.for`, `it.skipIf`, `it.runIf`, a tagged table, and the same
forms of `test` and `describe`, by the title as written in the file. `select.mjs` prints a `pattern` for each test, to
pass to the runner's name filter, such as `vitest -t`, so it runs every row of a table. The edge check, and the commands
that rewrite an ID in test names, read these forms too.
