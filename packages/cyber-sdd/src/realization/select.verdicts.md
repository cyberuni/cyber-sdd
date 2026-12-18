# Verdicts: select

| Criterion | Case | Verdict | Commit | Date | Judge | Unsettled | Reason | Inputs |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| E12 | vitest src/realization/parse.test.ts E12 | holds | 1cd06b25 | 2026-12-18 |  | none |  | src/realization/select.spec.md#E12@86d59803282e; src/realization/parse.ts@c8acbe2bc20d; src/realization/parse.test.ts@01a45b28b668 |
| E13 | vitest src/realization/parse.test.ts E13 | holds | 1cd06b25 | 2026-12-18 |  | none |  | src/realization/select.spec.md#E13@a605197aa86f; src/realization/parse.ts@c8acbe2bc20d; src/realization/parse.test.ts@01a45b28b668 |
| src/realization/select.spec.md | judge: src/realization/select | strained | 1cd06b25 | 2026-12-18 | claude-opus-5-5 (cold judge; revision-1 producer claude-sonnet-5-5, original producer claude-opus-5-5) |  | builder.code: footprint doc comment still describes the old (from <path> <symbol>) source form the line-110 regex no longer reads (select.ts:97-98); spec text: E9 example uses the old source form (select.spec.md:116) | src/realization/select.spec.md@e741e3ce9d66; src/realization/select.ts@d68cdb44615c; src/realization/parse.ts@c8acbe2bc20d; src/realization/select.test.ts@e81200ffd365; src/realization/parse.test.ts@01a45b28b668; src/skill-scripts/code/select.test.ts@7f11c89a3d7e |
