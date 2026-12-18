# Verdicts: resolve

| Criterion | Case | Verdict | Commit | Date | Judge | Unsettled | Reason | Inputs |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| E1 | vitest src/spec/resolve.test.ts E1 | holds | 1cd06b25 | 2026-12-18 |  | E1 (induced) |  | src/spec/resolve.spec.md#E1@de03ca729557; src/spec/resolve.ts@6c0ca2a48b8e; src/spec/resolve.test.ts@cac413163d3d |
| E2 | vitest src/spec/resolve.test.ts E2 | holds | 1cd06b25 | 2026-12-18 |  | E2 (induced) |  | src/spec/resolve.spec.md#E2@fa99c400e48d; src/spec/resolve.ts@6c0ca2a48b8e; src/spec/resolve.test.ts@cac413163d3d |
| E3 | vitest src/spec/resolve.test.ts E3 | holds | 1cd06b25 | 2026-12-18 |  | E3 (induced) |  | src/spec/resolve.spec.md#E3@a2debf124d3e; src/spec/resolve.ts@6c0ca2a48b8e; src/spec/resolve.test.ts@cac413163d3d |
| E4 | vitest src/spec/resolve.test.ts E4 | holds | 1cd06b25 | 2026-12-18 |  | E4 (induced) |  | src/spec/resolve.spec.md#E4@1a8f8ccbe8a9; src/spec/resolve.ts@6c0ca2a48b8e; src/spec/resolve.test.ts@cac413163d3d |
| E5 | vitest src/spec/resolve.test.ts E5 | holds | 1cd06b25 | 2026-12-18 |  | E5 (induced) |  | src/spec/resolve.spec.md#E5@4b498151a109; src/spec/resolve.ts@6c0ca2a48b8e; src/spec/resolve.test.ts@cac413163d3d |
| E6 | vitest src/spec/resolve.test.ts E6 | holds | 1cd06b25 | 2026-12-18 |  | E6 (induced) |  | src/spec/resolve.spec.md#E6@5e8890d4e8f2; src/spec/resolve.ts@6c0ca2a48b8e; src/spec/resolve.test.ts@cac413163d3d |
| E7 | vitest src/spec/resolve.test.ts E7 | holds | 1cd06b25 | 2026-12-18 |  | E7 (induced) |  | src/spec/resolve.spec.md#E7@f83b9d552daf; src/spec/resolve.ts@6c0ca2a48b8e; src/spec/resolve.test.ts@cac413163d3d |
| E8 | vitest src/spec/resolve.test.ts E8 | holds | 1cd06b25 | 2026-12-18 |  | E8 (induced) |  | src/spec/resolve.spec.md#E8@a7c63347b387; src/spec/resolve.ts@6c0ca2a48b8e; src/spec/resolve.test.ts@cac413163d3d |
| src/spec/resolve.spec.md | judge: src/spec/resolve | strained | 1cd06b25 | 2026-12-18 | claude-opus-5-5 (cold judge; revision-1 producer claude-sonnet-5-5, original producer claude-opus-5-5) |  | spec E3: qualifier match endsWith with no path boundary (resolve.ts:110); spec E4: a path outside the package root, or a directory, resolves (141-142); builder.code: comment says every folder under the root, loop adds direct children only (82-88) | src/spec/resolve.spec.md@01024e39f03f; src/spec/resolve.ts@6c0ca2a48b8e; src/spec/resolve.test.ts@cac413163d3d |
