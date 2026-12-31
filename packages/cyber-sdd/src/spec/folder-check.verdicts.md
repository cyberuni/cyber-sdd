# Verdicts: folder-check

| Criterion | Case | Verdict | Commit | Date | Judge | Unsettled | Reason | Inputs |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| E29 | vitest src/spec/folder-check.test.ts E29 | holds | 0809140e | 2026-12-18 |  | E29 (derived) |  | src/spec/folder-check.spec.md#E29@5325157796b6; src/spec/folder-check.ts@8e1c70763edb; src/spec/folder-check.test.ts@e17bba43e65b |
| E30 | vitest src/spec/folder-check.test.ts E30 | holds | 0809140e | 2026-12-18 |  | E30 (assumed) |  | src/spec/folder-check.spec.md#E30@4eb2b00f80a4; src/spec/folder-check.ts@8e1c70763edb; src/spec/folder-check.test.ts@e17bba43e65b |
| E32 | vitest src/spec/folder-check.test.ts E32 | holds | 0809140e | 2026-12-18 |  | none |  | src/spec/folder-check.spec.md#E32@4d235637ac6c; src/spec/folder-check.ts@8e1c70763edb; src/spec/folder-check.test.ts@e17bba43e65b |
| E33 | vitest src/spec/folder-check.test.ts E33 | holds | 0809140e | 2026-12-18 |  | none |  | src/spec/folder-check.spec.md#E33@c7410eed6d08; src/spec/folder-check.ts@8e1c70763edb; src/spec/folder-check.test.ts@e17bba43e65b |
| src/spec/folder-check.spec.md | judge: src/spec/folder-check | strained | 10d3945e | 2026-12-30 | claude-opus-5-6 |  | J1: an unquoted \| in an inline label (a -- E1: x \| y --> b), or a quoted one closed by -.->, is not read, though Mermaid reads it (R571), so its E ID is reported undefined. J2: a node name with . or / is cut (s.1 read as s) (R571): s.1([S]) -->\|E1: x\| b fails, and an undeclared s.2 beside s.1 passes. J6: in a([S]) --> b; c -->\|E1: x\| d the undeclared c is not reported (R568) | src/spec/folder-check.spec.md@aa6d9b029356; src/spec/folder-check.ts@5bef14c69e16; src/spec/folder-check.test.ts@604119f242e9; src/spec/edge-graph.ts@dd38da8f48ef |
