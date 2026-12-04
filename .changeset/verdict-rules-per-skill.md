---
"cyber-sdd-2": patch
---

Each skill's `scripts/rules.mjs` now carries only the subcommands its own skill text calls, built from one shared table (SDD v2 R201, R202): `implement` gets `roll-up`, `feature` only `gate` and `stale`. `already-failing` no longer counts a `flaky` base as already failing, so the reruns decide (R203), and counts a `known-issue` or `declined` base as already failing (R210); the verdict rules now have their own piece spec, `src/verdicts/verdicts.spec.md`.
