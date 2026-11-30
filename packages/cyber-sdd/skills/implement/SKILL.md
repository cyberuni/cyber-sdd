---
name: implement
description: "Writes a feature's code to meet its criteria and judges them by the tests. Induces spec statements from changed code. Use when asked to implement a feature or criterion, to start a feature from existing code, to backfill statements from code, or to triage and fix a failing check through the spec, as in \"/implement the archive command\"."
argument-hint: "[write|reconcile|gate] [feature or criteria]"
---

# Implement

The controller of a feature's implementation set: its code and tests. It is called by `feature` through Write,
Reconcile, and the gate, and also runs on its own. A call carries intent and references to criteria (IDs and the spec
file), never the criteria's text; read the criteria from the spec. It never writes a statement: `spec` is the only
writer, so statements go back to the caller for `spec`.

## Route

| The call or request | Part |
| --- | --- |
| write the code that meets the referenced criteria | [Write](#write) |
| code changed, or a feature starts from code | [Reconcile](#reconcile) |
| judge whether the criteria are met | [Gate](#gate) |

Run on its own, act as the workflow for the implementation set: Write, then Reconcile, then Gate, and hand the
statements to `spec` instead of writing them.

## Write

1. Read each referenced criterion in the spec, and the spec's Non-goals.
2. Change the code and tests so each criterion is met. Change nothing the criteria do not reach.
3. Return what changed: each file and symbol, and the criteria each serves.

## Reconcile

1. Induce statements from the code that changed. Name each source as a file and a symbol, and give each statement the
   state `induced`. A newer induction of a statement outweighs an older one.
2. Match each induced statement to the spec's statements: it is the same statement while it serves the same use case
   and judges the same thing. When you cannot tell, return it as a conflict for the Council.
3. Mark each purpose or goal you induced for the Council's approval before the spec gate.
4. Decide whether the change is conservative: it is when the induced statements agree with every settled statement.
   Otherwise it hands off to `spec`.
5. Return, in order: what is for the Council (conflicts with settled statements, induced purposes and goals), the
   induced statements with their sources, and whether the change is conservative.

## Gate

The gate judges the implementation; an agent that did not write it judges it.

1. Run the project's verify or test script.
2. Brief a subagent with no context from this session, with the Oracle's and the Architect's instructions when you
   have them, to judge each criterion referenced from above as met or not, against the code and the test results.
3. A failing eval-checked criterion, or a flaky test (its verdict changes on an unchanged state), counts only with a
   reproducing run attached. A failing deterministic test is its own evidence.
4. A criterion already failing at the change's base is reported apart from the change's own failures and does not
   block the gate; mark it `known-failing` with its reason.
5. Record one row per criterion in the spec folder's `verdicts.md`: the ID, the verdict (`holds`, `strained`,
   `unevaluated`, or `declined`), the gate, what it judged (the change's `git patch-id --stable` against its base),
   the date, and the unsettled statements a `holds` rests on. A row whose record no longer matches the work reads as
   `unevaluated`.
6. Pass only when the script passes and every referenced criterion holds.

## Done when

- **C1.** No statement was written to a spec file; induced statements were returned to the caller.
- **C2.** Each induced statement names a file and a symbol, and each induced purpose or goal is marked for the
  Council.
- **C3.** The gate's verdict rows carry the change's patch-id, and no failure without a reproducing run, where one is
  required, counted.
