---
implements:
  - ../../.agents/spec/README.md
  - ../../.agents/spec/implement/README.md
---

# Implement: the implementation set's controller

When the workflow calls it, `implement` is the controller of the implementation set, in cyber-truss's terms. It holds
a feature's code and tests consistent with the criteria referenced from above: it writes code, reconciles a change
to the code into statements for the spec, and runs the tests that judge whether the criteria are met. Run on its own,
it also acts as the workflow for the implementation set. It reconciles in its own way, not the spec controller's.
(directed, Q64)

Each statement keeps the ID and state it had where it was first written, and names the outcome it serves. Its suite
is this skill's evals.

## Procedure

- R90 (directed; serves K5, UC3): On Reconcile, the implementation controller induces statements from the code that
  changed, naming each source as a file and a symbol, and returns them to the workflow for the spec controller. A
  purpose or goal it induces is marked for the Council's approval before the spec gate.
- R91 (directed; serves K11, R26): The implementation controller decides whether a code change is conservative: it is
  when the induced statements agree with every settled statement.
- R92 (directed: P26, confirmed by the Council, Q77, 2026-11-30; serves R65, R68): The implementation controller's set holds the code and its tests. It runs the
  project's tests and evals over its functional criteria and returns each verdict; the runner decides whether a
  criterion is met. A failing eval-checked criterion, or a flaky test, counts only with a reproducing run.
- R82 (approved, Q59; revised by the Council, F17 and O55, 2026-11-30; serves K9, R13, K11): There is one verdict record per
  rung, beside that rung's own spec. `implement` writes the functional verdicts beside the functional spec (the
  `<name>.spec.md`); `spec` writes the design-level roll-ups in the design spec folder. Each rung's gate writes its own
  record. One row per criterion holds its ID, its verdict, the commit its check ran at, the date, and the unsettled
  statements a `holds` rests on. A later commit leaves the verdict standing only when `git diff <commit>..HEAD`
  touches none of the criterion's inputs: its spec file, its mapped code, or its check. Otherwise the row reads as
  unevaluated.
- R98 (induced from R82, R13, C26 of the criteria governance; revised by an agent with evidence: the verdicts that pass
  a gate were unstated, cold review 2026-11-30, F20): A verdict in a rung's record is one of `holds`, `strained`,
  `unevaluated`, or `declined`. A `holds` that rests on unsettled statements names them. A criterion that was already
  failing at the change's base is marked `known-failing` with its reason. Only `holds` and `known-failing` pass a
  gate (K9); `unevaluated`, `strained`, and `declined` do not. The runner decides `holds`, `strained` (an unmet
  criterion, of a kind per C22), and `unevaluated`; `known-failing` is a `strained` criterion that also fails at the
  base; `declined` comes only from the Council (C24), per C26 of the criteria governance
  (`.agents/spec/governances/criteria-governance.md`).
- R99 (directed: P26, confirmed by the Council, Q77, 2026-11-30; serves R69, R92): An eval whose verdict a model decides uses a judge model that did not write
  the work.
- R103 (approved, F16; serves R13): A failure was already there when it also fails at the change's base: a
  deterministic test is run there, and an eval-checked criterion reuses the verdict recorded there (R82). Where no
  base verdict exists, it was already there when the change touched none of its inputs: the statements and the
  implementation the criterion was derived from. Each failure found this way is marked known-failing with its
  reason, so the next change does not find it again.
- R108 (directed; serves R65): On Reconcile, the implementation controller keeps its rung consistent: the code's
  interfaces stay consistent with the rest of the code, and the code that uses a changed interface is updated to it.
- R110 (induced from R105, R97; the traces to R100 and R101 moved to the mapping, P28, 2026-11-30; revised by an agent,
  cold review 2026-11-30, F21; revised by an agent from the Council's decision P27, 2026-11-30: the Oracle sits at the
  workflow): The implementation controller has its rung kept consistent, and its structure checked against the
  architecture, by a fresh subagent given the Architect's instructions, as part of reconciling it. The Oracle's
  review of every touched feature is the workflow's (R105).
- R111 (induced from R99, R82): Each verdict an eval's model decides records the judge model, so a judge that wrote
  the work can be found.
- R128 (directed, the Council 2026-11-30: "user can customize how to implement skills. We default to use
  /cyber-agentkit:skill"; serves the implement spec's purpose): When the code a Write changes is an agent skill, the
  implementation controller builds or changes it by the method the reference `sdd2.skill-method` names. Its default is
  the `skill` skill of `cyber-agentkit`; a repository or a user replaces it through `config-sdd`. The reference's name
  is the agent's choice.
- R149 (induced from R36, R40; serves R36, R40): On Ask with a feature to delete, the implementation controller
  returns the feature's code and tests, each part of that code that another feature also uses, and each place in
  other features' code, tests, or documents that refers to the feature. It changes nothing on that Ask.
- R150 (induced from R35, R36, R38, R40; serves R35, R36, R38, R40): On Write with a deletion, the implementation
  controller removes the feature's code and tests that no other feature uses, and keeps each part another feature
  uses. It updates the code and tests of other features that referred to what it removed, and returns those changes
  so the workflow reconciles them as a change to the code.
- R163 (directed, the Council 2026-11-30, P33; serves R113): On Write with design criteria, the implementation
  controller decides how the code is split. Its Architect plans the structure first: from the design criteria the
  workflow sends and the project's architecture concerns, it decides which pieces of the implementation change or are
  added, each with its own functional spec.
- R164 (directed, the Council 2026-11-30, P33; serves R163): For each piece, the implementation controller updates the
  functional spec first, its intent derived from the design criteria and then its criteria, which are its tests or eval cases (R167), and
  only then changes the code.
- R165 (directed, the Council 2026-11-30, P33; serves R113, R119): The implementation controller returns the split in
  its Write result as mapping rows: each design criterion with the functional specs and the tests or eval cases that deliver it (R167).
  The rows are proposed, so they stay assumed (R118) until settled.
- R166 (directed, the Council 2026-11-30, O72; serves R112): When a design outcome needs a black-box test, the
  implementation controller writes it as an ordinary test or eval of a functional criterion, not as a check of the
  design criterion.
