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
  words are and quotes the words that decided its state. It is the only writer of statements.
- R88 (directed; serves K9, R4): On Reconcile, the spec controller revises each unsettled statement below a changed
  one to agree with it, as induced from it. A settled statement that no longer agrees is returned to the workflow as
  a conflict.
- R64 (directed; serves R67): A changed set of statements is checked for consistency within itself before it is checked against
  the rest of the project.
- R80 (approved; serves K7, R67): A conflict an agent repairs itself is repaired by changing the lowest-ranked
  statement in it: assumed first, then induced, then tentative. Between two of the same rank, the one written most
  recently is changed.
- R89 (tentative: "I tend to think", P26; serves R86): On Reconcile, the spec controller returns references to each criterion it added or
  changed, for the workflow to send down. It sends nothing down itself.
- R79 (tentative: "I tend to think", P26; revised by an agent from the Council's decision P28, 2026-11-30; serves
  R65): Each controller reports whether its criteria hold from the verdicts that come back from below. The spec
  controller rolls each design criterion up over the mapping (R113), from the functional criteria mapped to it, reads
  the criterion's acceptance check (R114), and records both and the gate result in the spec folder's verdict record
  (R82). Where the two disagree, the criterion does not pass, and it returns the disagreement to the workflow as a
  finding for the Oracle (R115).
- R95 (induced from K11, R66; the trace to R20 moved to the mapping, P28, 2026-11-30; revised by an agent with evidence: a design row is judged by the spec file's
  hash (R82, R58), so any edit makes it stale, cold review 2026-11-30, F22, F21): The spec controller decides whether a
  spec change is conservative: it is when every criterion keeps its ID and the same statement (R61). A conservative
  change re-computes the roll-up over the mapping from the existing functional verdicts, without rerunning the
  implementation.
- R96 (induced from R87, R80; the trace to R27 moved to the mapping, P28, 2026-11-30; revised by an agent, cold review
  2026-11-30, F21): A conflict among statements induced from code is reconciled by the spec controller, as
  the only writer of statements, by R80's order.
- R97 (tentative: "I tend to think", P26; serves R65, R105; the traces to R100 and R101 moved to the mapping, P28,
  2026-11-30; revised by an agent with evidence: it is a review, not a gate, so R69 does not apply, cold review
  2026-11-30, F27, F21; revised by an agent from the Council's decision P27, 2026-11-30: the Oracle sits at the
  workflow, so only the Architect reviews a rung): The spec controller has its rung kept consistent, and its
  structure checked against the architecture, by a fresh subagent that did not write it, given the Architect's
  instructions. The Oracle's review of every touched feature is the workflow's (R105). The review is part of
  reconciling, not the gate (K9).
