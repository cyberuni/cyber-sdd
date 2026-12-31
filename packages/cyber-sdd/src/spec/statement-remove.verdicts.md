# Verdicts: statement-remove

| Criterion | Case | Verdict | Commit | Date | Judge | Unsettled | Reason | Inputs |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| src/spec/statement-remove.spec.md | judge: src/spec/statement-remove | strained | 10d3945e | 2026-12-30 | claude-opus-5-6 |  | J1: an unquoted \| in an inline label (a -- E1: x \| y --> b), or a quoted one closed by -.->, is not read, though Mermaid reads it (R571), so a removal leaves the edge that defines the removed ID (R317, E17) | src/spec/statement-remove.spec.md@f18b251ed7df; src/spec/statement-remove.ts@5b7c4c953e87; src/spec/statement-remove.test.ts@3d114ba0e172; src/spec/edge-graph.ts@dd38da8f48ef; src/spec/citers.ts@e9b2c1eed020 |
