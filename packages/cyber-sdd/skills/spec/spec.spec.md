---
implements:
  - ../../.agents/spec/README.md
  - ../../.agents/spec/spec/README.md
---

# Spec: the spec set's controller

When the workflow calls it, `spec` is the controller of the spec set, in cyber-truss's terms. It holds a feature's
design spec consistent: it places statements, reconciles them, and judges the spec at its gate. Run on its own, it
also acts as the workflow for the spec set. (directed, Q64)

Each statement keeps the ID and state it had where it was first written, and names the outcome it serves. Its suite
is this skill's evals.

## Procedure

- R87 (directed; serves R1, R3, K2): On Ask and Write, the spec controller places each part it receives by what the
  part is (the parent's R1) and gives it the state the part's firmness decides. Each placed statement cites where the
  words are and quotes the words that decided its state. It is the only writer of statements.
- R88 (directed; serves K9, R4): On Reconcile, the spec controller revises each unsettled statement below a changed
  one to agree with it, as induced from it. A settled statement that no longer agrees is returned to the workflow as
  a conflict.
- R64 (directed; serves R67): A changed set of statements is checked for consistency within itself before it is checked against
  the rest of the project.
- R80 (approved; serves K7, R67): A conflict an agent repairs itself is repaired by changing the lowest-ranked
  statement in it: assumed first, then induced, then tentative. Between two of the same rank, the one written most
  recently is changed.
- R89 (directed; serves R65, R86): The spec controller sends the criteria down the rung: on a change that is not
  conservative, the workflow receives references to each criterion added or changed, for the implementation
  controller.
- R79 (directed; serves R65): Each set's controller judges its own gate. The spec controller's gate passes when the
  spec is complete and consistent, within itself and then against other specs. It records that verdict in the spec
  folder's verdict record (R82), judged against the spec file's `git hash-object`.
- R95 (induced from K11, R66): The spec controller decides whether a spec change is conservative: it is when every
  criterion keeps its ID and its verdict in the verdict record.
- R96 (induced from R87, R80): A conflict among statements induced from code is reconciled by the spec controller, as
  the only writer of statements, by R80's order.
- R97 (induced from R69, R79): The spec controller has its gate judged by a fresh subagent that did not write the
  spec, given the Oracle's and the Architect's instructions.
