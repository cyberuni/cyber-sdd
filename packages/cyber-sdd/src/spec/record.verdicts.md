# Verdicts: record

| Criterion | Case | Verdict | Commit | Date | Judge | Unsettled | Reason | Inputs |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| E3 | vitest src/spec/record.test.ts E3 | holds | 0809140e | 2026-12-18 |  | none |  | src/spec/record.spec.md#E3@36d95e5d9513; src/spec/record.ts@b5e3d53d2257; src/spec/record.test.ts@68c66f8255b5 |
| E1 | vitest src/spec/record.test.ts E1 | holds | 0809140e | 2026-12-18 |  | none |  | src/spec/record.spec.md#E1@809c8516789c; src/spec/record.ts@b5e3d53d2257; src/spec/record.test.ts@68c66f8255b5 |
| E2 | vitest src/spec/record.test.ts E2 | holds | 0809140e | 2026-12-18 |  | none |  | src/spec/record.spec.md#E2@79ed566c6468; src/spec/record.ts@b5e3d53d2257; src/spec/record.test.ts@68c66f8255b5 |
| src/spec/record.spec.md | judge: src/spec/record | holds | 0809140e | 2026-12-18 | claude-opus-5-5 (cold judge; revision-2 and revision-1 producer claude-sonnet-5-5, original producer claude-opus-5-5) | none | revision-1 findings fixed: .agents/specs/** no longer counted (record.ts:101-111); the pathspec is scoped to the spec set's folder (92-113). No finding. Observation: E3's .agents/spec/**/*.md inclusion and its record-file skip have no test of their own (record.ts:103, 110-111) | src/spec/record.spec.md@ab06f8c20609; src/spec/record.ts@b5e3d53d2257; src/spec/record.test.ts@68c66f8255b5 |
