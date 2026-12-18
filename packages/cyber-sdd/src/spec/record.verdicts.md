# Verdicts: record

| Criterion | Case | Verdict | Commit | Date | Judge | Unsettled | Reason | Inputs |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| E3 | vitest src/spec/record.test.ts E3 | holds | dc469a7c | 2026-12-18 |  | none |  | src/spec/record.spec.md#E3@36d95e5d9513; src/spec/record.ts@6199c8acca9e; src/spec/record.test.ts@a166a4bbff79 |
| E1 | vitest src/spec/record.test.ts E1 | holds | dc469a7c | 2026-12-18 |  | none |  | src/spec/record.spec.md#E1@809c8516789c; src/spec/record.ts@6199c8acca9e; src/spec/record.test.ts@a166a4bbff79 |
| E2 | vitest src/spec/record.test.ts E2 | holds | dc469a7c | 2026-12-18 |  | none |  | src/spec/record.spec.md#E2@79ed566c6468; src/spec/record.ts@6199c8acca9e; src/spec/record.test.ts@a166a4bbff79 |
| src/spec/record.spec.md | judge: src/spec/record | strained | dc469a7c | 2026-12-18 | claude-sonnet-5-5 (cold judge; producer claude-opus-5-5) |  | builder.code: per-commit loop skips /evals/ only mid-path and never __fixtures__, unlike its pathspec (record.ts:101-108, E3). builder.code.test: E3 fixture and prose exclusions untested in record.test.ts | src/spec/record.spec.md@ab06f8c20609; src/spec/record.ts@6199c8acca9e; src/spec/record.test.ts@a166a4bbff79 |
