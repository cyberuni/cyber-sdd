# Verdicts: conservative

| Criterion | Case | Verdict | Commit | Date | Judge | Unsettled | Reason | Inputs |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| E1 | vitest src/spec/conservative.test.ts E1 | holds | dc469a7c | 2026-12-18 |  | none |  | src/spec/conservative.spec.md#E1@fafe75f8d058; src/spec/conservative.ts@b8b9e084183f; src/spec/conservative.test.ts@96277ae61286 |
| src/spec/conservative.spec.md | judge: src/spec/conservative | strained | dc469a7c | 2026-12-18 | claude-sonnet-5-5 (cold judge; producer claude-opus-5-5) |  | builder.code: dead ternary and cast on parsed.id; state and marker regexes repeated instead of statement.ts helpers (conservative.ts) | src/spec/conservative.spec.md@92b30960eb69; src/spec/conservative.ts@b8b9e084183f; src/spec/conservative.test.ts@96277ae61286 |
