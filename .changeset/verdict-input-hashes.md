---
"cyber-sdd-2": patch
---

Each verdict row records the hashes of its inputs, and a row is stale when one of them no longer hashes as recorded, not when a later commit touched it. `rules.mjs hash --input <path>...` prints the row's `Inputs` cell (a file, a folder, or one statement or section of a Markdown file, as `README.md#R7`), and `rules.mjs stale --recorded <cell>` compares it with the files now; a row that records no hashes, as a commit-only row did, is stale and unknown, so it reads `unevaluated`. `spec` gets its own `scripts/rules.mjs` to record the hashes of the design rows and coverage marks it writes (SDD v2 R82, R196, R202).
