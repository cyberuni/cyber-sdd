# Verdicts: create

| Criterion | Case | Verdict | Commit | Date | Judge | Unsettled | Reason | Inputs |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| src/spec/create.spec.md | judge: src/spec/create | strained | 56581a35 | 2026-12-30 | claude-opus-5-6 |  | F1 (architect, level of abstraction): the command accepts edges, such as a quoted label, that edges/parse-graph.ts does not read, so criterion coverage can miss them | src/spec/create.spec.md@f2654625b0e1; src/spec/create.ts@19b8107dd5c2; src/spec/create.test.ts@ef3ab75cc257; src/spec/edge-graph.ts@b845b66086a3 |
