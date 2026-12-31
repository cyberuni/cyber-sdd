# Verdicts: statement-renumber

| Criterion | Case | Verdict | Commit | Date | Judge | Unsettled | Reason | Inputs |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| src/spec/statement-renumber.spec.md | judge: src/spec/statement-renumber | strained | 10d3945e | 2026-12-30 | claude-opus-5-6 |  | J1: an unquoted \| in an inline label (a -- E1: x \| y --> b), or a quoted one closed by -.->, is not read, though Mermaid reads it (R571), so a renumbering leaves the old ID on it (R323, E3) | src/spec/statement-renumber.spec.md@660ea495a779; src/spec/statement-renumber.ts@c8a1e212d90d; src/spec/statement-renumber.test.ts@f9e769bba166; src/spec/edge-graph.ts@dd38da8f48ef; src/spec/citers.ts@e9b2c1eed020 |
