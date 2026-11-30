---
implements:
  - ../../.agents/spec/README.md
  - ../../.agents/spec/spec/README.md
---

# Spec: the spec set's controller

When the workflow calls it, `spec` is the controller of the spec set, in cyber-truss's terms. It holds a feature's
design spec consistent: it places statements, reconciles them, and rolls up the verdicts that decide the spec's gate, over the mapping the workflow keeps. Run on its own, it
also acts as the workflow for the spec set. (directed, Q64)

Each statement keeps the ID and state it had where it was first written, and names the outcome it serves. Its suite
is this skill's evals.

## Procedure

- R87 (directed; serves R1, R3, K2): On Ask and Write, the spec controller places each part it receives by what the
  part is (the parent's R1) and gives it the state the part's firmness decides. Each placed statement cites where the
  words are and quotes the words that decided its state. It is the only writer of the design spec's statements; the implementation controller writes the functional spec's
  (directed, O74, 2026-11-30).
- R88 (directed; serves K9, R4): On Reconcile, the spec controller revises each unsettled statement below a changed
  one to agree with it, as induced from it. A settled statement that no longer agrees is returned to the workflow as
  a conflict.
- R64 (directed; serves R67): A changed set of statements is checked for consistency within itself before it is checked against
  the rest of the project.
- R80 (approved; serves K7, R67): A conflict an agent repairs itself is repaired by changing the lowest-ranked
  statement in it: assumed first, then induced, then tentative. Between two of the same rank, the one written most
  recently is changed.
- R89 (directed: P26, confirmed by the Council, Q77, and reworded, P32, 2026-11-30; serves R86): On Reconcile, the
  spec controller lists, in its return to the workflow, references to each criterion it added or changed, for the
  workflow to send down to the implementation controller. It sends nothing down itself.
- R79 (directed: P26, confirmed by the Council, Q77, 2026-11-30; revised by an agent from the Council's decisions P28 and O72, 2026-11-30; serves
  R65): Each controller reports whether its criteria hold from the verdicts that come back from below. The spec
  controller rolls each design criterion up over the mapping (R113), from the functional criteria mapped to it, and
  records the roll-up and the gate result in the spec folder's verdict record (R82). The roll-up alone decides a design
  criterion's verdict (directed, O72).
- R95 (induced from K11, R66; the trace to R20 moved to the mapping, P28, 2026-11-30; revised by an agent with evidence: a design row is judged by the spec file's
  hash (R82, R58), so any edit makes it stale, cold review 2026-11-30, F22, F21): The spec controller decides whether a
  spec change is conservative: it is when every criterion keeps its ID and the same statement (R61). A conservative
  change re-computes the roll-up over the mapping from the existing functional verdicts, without rerunning the
  implementation.
- R96 (induced from R87, R80; the trace to R27 moved to the mapping, P28, 2026-11-30; revised by an agent, cold review
  2026-11-30, F21): A conflict among statements induced from code is reconciled by the spec controller, as
  the only writer of the design spec's statements, by R80's order.
- R97 (directed: P26, confirmed by the Council, Q77, 2026-11-30; serves R65, R105; the traces to R100 and R101 moved to the mapping, P28,
  2026-11-30; revised by an agent with evidence: it is a review, not a gate, so R69 does not apply, cold review
  2026-11-30, F27, F21; revised by an agent from the Council's decision P27, 2026-11-30: the Oracle sits at the
  workflow, so only the Architect reviews a rung): The spec controller has its rung kept consistent, and its
  structure checked against the architecture, by a fresh subagent that did not write it, given the Architect's
  instructions. The Oracle's review of every touched feature is the workflow's (R105). The review is part of
  reconciling, not the gate (K9).
- R122 (induced from R8, R10, UC1.1, UC1.3): On Ask with the intent for a new feature, the spec controller returns
  each existing feature whose purpose or goals the intent overlaps, and whether the intent states a single purpose;
  when it does not, the return lists the purposes it read in the intent. It places nothing on that Ask.
- R123 (induced from R12, UC1.5): On Write with a need the Council says a created feature missed while every criterion
  passed, the spec controller revises the feature's intent or criteria and returns references to each criterion it
  added or changed. A change it would make to a settled statement is returned as a conflict.
- R124 (induced from R54, UC1.4): After a failed verdict, the spec controller revises an unsettled statement only when
  the Write carries evidence that the statement, not the code, was wrong. It records that evidence on the revised
  statement and returns the revision for the hand-off. Without that evidence it revises nothing and says so.
- R133 (induced from R21, R71, UC2.5, UC2.7; serves R21, R71): On Ask with an edit to an existing feature's
  statements, the spec controller returns whether the feature has a spec, and whether the edit changes the purpose so
  far that it no longer describes the feature. It places nothing on that Ask.
- R140 (induced from R32, R33, R34, R37, R72, R74; serves R32, R33, R34, R37, R72, R74): On Ask with a feature to
  deprecate or delete, the spec controller returns whether the feature has a spec; whether it is already deprecated,
  and its recorded replacement; whether a named replacement has a spec; and each statement of another feature that
  refers to the feature, with that statement's state. It places nothing on that Ask.
- R141 (directed, Q78, 2026-11-30; serves R29, R31): On Write with a deprecation, the spec controller marks the
  feature's design spec as deprecated in its front matter: `deprecated: true`, and `replaced-by: <feature>` when a
  replacement was named. It marks no functional spec, since one can serve several features; a reader of the code
  reaches the mark through the functional spec's `implements:`. It changes no criterion. When the feature is already
  marked and the replacement differs, it changes `replaced-by` and records the change.
- R148 (induced from R35, R36, R37, R38; serves R35, R36, R37, R38): On Write with a deletion, the spec controller
  removes the feature's spec folder. It revises each unsettled statement of another feature that refers to the
  deleted feature, as K7 allows, and records each revision. It changes no settled statement: it returns each one that
  refers to the deleted feature as a conflict.
