# Verdicts: statement-update

| Criterion | Case | Verdict | Commit | Date | Judge | Unsettled | Reason | Inputs |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| src/spec/statement-update.spec.md | judge: src/spec/statement-update | strained | 56581a35 | 2026-12-30 | claude-opus-5-6 |  | F7: E60 keeps a start node declared on the replaced line, which spec-integrity#R567 does not yet say. F1 (architect, level of abstraction): the command accepts edges, such as a quoted label, that edges/parse-graph.ts does not read, so criterion coverage can miss them | src/spec/statement-update.spec.md@df0c55064437; src/spec/statement-update.ts@c05d49be0ffe; src/spec/statement-update.test.ts@8ac193ec70f0; src/spec/edge-graph.ts@b845b66086a3 |
