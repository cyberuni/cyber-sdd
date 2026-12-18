# Verdicts: conservative

| Criterion | Case | Verdict | Commit | Date | Judge | Unsettled | Reason | Inputs |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| E1 | vitest src/spec/conservative.test.ts E1 | holds | 1cd06b25 | 2026-12-18 |  | none |  | src/spec/conservative.spec.md#E1@fafe75f8d058; src/spec/conservative.ts@a5dfbfc82618; src/spec/conservative.test.ts@96277ae61286 |
| src/spec/conservative.spec.md | judge: src/spec/conservative | strained | 1cd06b25 | 2026-12-18 | claude-opus-5-5 (cold judge; revision-1 producer claude-sonnet-5-5, original producer claude-opus-5-5) |  | spec E5: a statement parsing in one version only compares parsed text with afterId text, so an annotation-only change reads as other words (conservative.ts:53); builder.code: Entry.annotation written, never read (24-25, 65). builder.code.test: E8 duplicate in the before version untested (conservative.test.ts:74-78). Apart, predates the change: untitled fence test (101) | src/spec/conservative.spec.md@92b30960eb69; src/spec/conservative.ts@a5dfbfc82618; src/spec/conservative.test.ts@96277ae61286 |
