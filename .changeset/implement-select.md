---
"cyber-sdd-2": patch
---

`implement` selects the tests a design criterion involves by script: `scripts/select.mjs feature#R1,R2` reads the feature's `realization.md` with a strict edge grammar and prints each criterion's edges and tests as JSON, and `--touches` answers the reverse, which design criteria changed files or pieces touch. A malformed realization line fails loudly. The script is its own piece with a functional spec (`src/realization/select.spec.md`) and vitest tests cited from the realization (SDD v2 R192, R194, R195, R199, R201).
