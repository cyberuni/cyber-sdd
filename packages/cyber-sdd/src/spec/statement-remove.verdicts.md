# Verdicts: statement-remove

| Criterion | Case | Verdict | Commit | Date | Judge | Unsettled | Reason | Inputs |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| src/spec/statement-remove.spec.md | judge: src/spec/statement-remove | strained | fe819003 | 2026-12-30 | claude-opus-5-6 |  | K1: a line that holds one edge and a node on its own, as L -->\|E2: x\| b; b[Done], is refused as holding another edge (R576) | src/spec/statement-remove.spec.md@f18b251ed7df; src/spec/statement-remove.ts@5b7c4c953e87; src/spec/statement-remove.test.ts@40b7896f51cc; src/spec/edge-graph.ts@6d4b735e7ee5; src/spec/citers.ts@e9b2c1eed020 |
