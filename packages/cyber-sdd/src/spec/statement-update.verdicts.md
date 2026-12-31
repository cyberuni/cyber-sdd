# Verdicts: statement-update

| Criterion | Case | Verdict | Commit | Date | Judge | Unsettled | Reason | Inputs |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| src/spec/statement-update.spec.md | judge: src/spec/statement-update | strained | 10d3945e | 2026-12-30 | claude-opus-5-6 |  | J3: the form check accepts a line read as a directive (direction -->\|{id}: x\| b, class, end) and an unclosed quote, and refuses o-- {id}: x --o (R578). J1: an unquoted \| in an inline label (a -- E1: x \| y --> b), or a quoted one closed by -.->, is not read, though Mermaid reads it (R571). J5: a chart of a spec with no Decision graph section takes the edge (R573). F1 (architect): edges/parse-graph.ts reads fewer edge forms than the commands write, as a quoted or thick label, so coverage misses them | src/spec/statement-update.spec.md@d66dc677532b; src/spec/statement-update.ts@c0221f3c5ab5; src/spec/statement-update.test.ts@3cefa38b56fa; src/spec/edge-graph.ts@dd38da8f48ef |
