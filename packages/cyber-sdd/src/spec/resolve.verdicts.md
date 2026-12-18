# Verdicts: resolve

| Criterion | Case | Verdict | Commit | Date | Judge | Unsettled | Reason | Inputs |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| E1 | vitest src/spec/resolve.test.ts E1 | holds | dc469a7c | 2026-12-18 |  | E1 (induced) |  | src/spec/resolve.spec.md#E1@de03ca729557; src/spec/resolve.ts@06b09fcaca70; src/spec/resolve.test.ts@044d5309ae2f |
| E2 | vitest src/spec/resolve.test.ts E2 | holds | dc469a7c | 2026-12-18 |  | E2 (induced) |  | src/spec/resolve.spec.md#E2@fa99c400e48d; src/spec/resolve.ts@06b09fcaca70; src/spec/resolve.test.ts@044d5309ae2f |
| E3 | vitest src/spec/resolve.test.ts E3 | holds | dc469a7c | 2026-12-18 |  | E3 (induced) |  | src/spec/resolve.spec.md#E3@a2debf124d3e; src/spec/resolve.ts@06b09fcaca70; src/spec/resolve.test.ts@044d5309ae2f |
| E4 | vitest src/spec/resolve.test.ts E4 | holds | dc469a7c | 2026-12-18 |  | E4 (induced) |  | src/spec/resolve.spec.md#E4@1a8f8ccbe8a9; src/spec/resolve.ts@06b09fcaca70; src/spec/resolve.test.ts@044d5309ae2f |
| E5 | vitest src/spec/resolve.test.ts E5 | holds | dc469a7c | 2026-12-18 |  | E5 (induced) |  | src/spec/resolve.spec.md#E5@4b498151a109; src/spec/resolve.ts@06b09fcaca70; src/spec/resolve.test.ts@044d5309ae2f |
| E6 | vitest src/spec/resolve.test.ts E6 | holds | dc469a7c | 2026-12-18 |  | E6 (induced) |  | src/spec/resolve.spec.md#E6@5e8890d4e8f2; src/spec/resolve.ts@06b09fcaca70; src/spec/resolve.test.ts@044d5309ae2f |
| E7 | vitest src/spec/resolve.test.ts E7 | holds | dc469a7c | 2026-12-18 |  | E7 (induced) |  | src/spec/resolve.spec.md#E7@f83b9d552daf; src/spec/resolve.ts@06b09fcaca70; src/spec/resolve.test.ts@044d5309ae2f |
| E8 | vitest src/spec/resolve.test.ts E8 | holds | dc469a7c | 2026-12-18 |  | E8 (induced) |  | src/spec/resolve.spec.md#E8@a7c63347b387; src/spec/resolve.ts@06b09fcaca70; src/spec/resolve.test.ts@044d5309ae2f |
| src/spec/resolve.spec.md | judge: src/spec/resolve | strained | dc469a7c | 2026-12-18 | claude-sonnet-5-5 (cold judge; producer claude-opus-5-5) |  | builder.code.test: E8 test returns early when a package.json sits above the temp dir (resolve.test.ts:117-120); E7 dist, .git, .turbo exclusions untested (82-97) | src/spec/resolve.spec.md@01024e39f03f; src/spec/resolve.ts@06b09fcaca70; src/spec/resolve.test.ts@044d5309ae2f |
