# Verdicts: select

| Criterion | Case | Verdict | Commit | Date | Judge | Unsettled | Reason | Inputs |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| E12 | vitest src/realization/parse.test.ts E12 | holds | 1cd06b25 | 2026-12-18 |  | none |  | src/realization/select.spec.md#E12@86d59803282e; src/realization/parse.ts@c8acbe2bc20d; src/realization/parse.test.ts@01a45b28b668 |
| E13 | vitest src/realization/parse.test.ts E13 | holds | 1cd06b25 | 2026-12-18 |  | none |  | src/realization/select.spec.md#E13@a605197aa86f; src/realization/parse.ts@c8acbe2bc20d; src/realization/parse.test.ts@01a45b28b668 |
| src/realization/select.spec.md | judge: src/realization/select | holds | 0809140e | 2026-12-18 | claude-opus-5-5 (cold judge; revision-2 and revision-1 producer claude-sonnet-5-5, original producer claude-opus-5-5) | none | revision-1 findings fixed (select.ts:95-99; select.spec.md:116). No finding. Observation: no refusal test for an annotation whose id differs from its edge's, though the code refuses it (parse.test.ts:116-124) | src/realization/select.spec.md@e500221c95f4; src/realization/select.ts@1a8c0e3c2bce; src/realization/parse.ts@c8acbe2bc20d; src/realization/select.test.ts@e81200ffd365; src/realization/parse.test.ts@01a45b28b668; src/skill-scripts/code/select.test.ts@7f11c89a3d7e |
