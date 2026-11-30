---
implements:
  - ../../.agents/spec/README.md
---

# Reconcile

How a change is managed, the procedure behind the outcomes in the parent design spec. `feature`, `spec`, and
`implement` load this skill by name, so the procedure is the same in each. (approved, P22, P23)

Each statement keeps the ID and state it had in the design spec, and names the outcome it serves. Its suite is this
skill's evals.

## Procedure

- R63 (directed; serves K9, UC3): A change runs two ways in parallel: down from intent through use cases and criteria, and through the
  implementation, which is then induced again. The two meet and are reconciled into one consistent state.
- R64 (directed; serves R67): A changed set of statements is checked for consistency within itself before it is checked against
  the rest of the project.
- R66 (approved; serves K9, R20, R26): A command of one half hands off to the other unless its change is conservative (K11).
- R79 (directed; serves R65): Each half owns its gate.
- R80 (approved; serves K7, R67): A conflict an agent repairs itself is repaired by changing the lowest-ranked
  statement in it: assumed first, then induced, then tentative. Between two of the same rank, the one written most
  recently is changed.
- R81 (approved, Q60; serves R70): This skill writes no statement and no code. The `spec` skill writes every
  statement, and the implementation's owner writes every code change, from this skill's report.
- R82 (approved, Q59; serves K9, R13, K11): Each spec folder keeps a verdict record, `verdicts.md`, beside the spec.
  The gates write it and this skill reads it. One row per criterion holds its verdict, the gate, what the gate judged
  (the spec file's `git hash-object`, or the change's `git patch-id --stable` against its base), and the date. A row
  whose record no longer matches the work reads as unevaluated.
