# Verdicts: create

| Criterion | Case | Verdict | Commit | Date | Judge | Unsettled | Reason | Inputs |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| src/spec/create.spec.md | judge: src/spec/create | strained | 10d3945e | 2026-12-30 | claude-opus-5-6 |  | J3: the form check accepts a line read as a directive (direction -->\|{id}: x\| b, class, end) and an unclosed quote, and refuses o-- {id}: x --o (R578). J2: a node name with . or / is cut (s.1 read as s) (R571). J1: an unquoted \| in an inline label (a -- E1: x \| y --> b), or a quoted one closed by -.->, is not read, though Mermaid reads it (R571). F1 (architect): edges/parse-graph.ts reads fewer edge forms than the commands write, as a quoted or thick label, so coverage misses them | src/spec/create.spec.md@6278faf316b4; src/spec/create.ts@97243d6e3ebc; src/spec/create.test.ts@36fd915852fb; src/spec/edge-graph.ts@dd38da8f48ef |
