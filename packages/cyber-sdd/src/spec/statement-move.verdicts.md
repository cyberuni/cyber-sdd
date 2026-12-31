# Verdicts: statement-move

| Criterion | Case | Verdict | Commit | Date | Judge | Unsettled | Reason | Inputs |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| src/spec/statement-move.spec.md | judge: src/spec/statement-move | strained | 10d3945e | 2026-12-30 | claude-opus-5-6 |  | J4: an edge closed by .- or .-x or .-o (V -. E2: x .- t) keeps its end node name when the destination names it, and nothing is said (R577). J1: an unquoted \| in an inline label (a -- E1: x \| y --> b), or a quoted one closed by -.->, is not read, though Mermaid reads it (R571). J5: a chart of a spec with no Decision graph section takes the edge (R573) | src/spec/statement-move.spec.md@bf825eab6f48; src/spec/statement-move.ts@75008ab9d8e5; src/spec/statement-move.test.ts@75685249cf78; src/spec/edge-graph.ts@dd38da8f48ef; src/spec/citers.ts@e9b2c1eed020 |
