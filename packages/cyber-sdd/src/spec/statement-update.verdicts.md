# Verdicts: statement-update

| Criterion | Case | Verdict | Commit | Date | Judge | Unsettled | Reason | Inputs |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| src/spec/statement-update.spec.md | judge: src/spec/statement-update | strained | fe819003 | 2026-12-30 | claude-opus-5-6 |  | K1: a line that holds one edge and a node on its own, as L -->\|E2: x\| b; b[Done], is refused as holding another edge (R570). F1 (architect, level of abstraction): edges/parse-graph.ts reads fewer edge forms than the commands write, as a quoted or thick label, so criterion coverage misses them | src/spec/statement-update.spec.md@d66dc677532b; src/spec/statement-update.ts@c0221f3c5ab5; src/spec/statement-update.test.ts@5a0615778c5e; src/spec/edge-graph.ts@6d4b735e7ee5 |
