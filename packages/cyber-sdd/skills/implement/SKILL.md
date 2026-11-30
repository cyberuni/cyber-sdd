---
name: implement
description: "Writes a feature's code to meet its criteria and runs the tests that decide them. Induces spec statements from changed code. Use when asked to implement a feature or criterion, to start a feature from existing code, to backfill statements from code, or to triage and fix a failing check through the spec, as in \"/implement the archive command\"."
argument-hint: "[write|reconcile|gate] [feature or criteria]"
metadata:
  references: "sdd2.skill-method"
---

# Implement

The controller of a feature's implementation set: its code and tests. It is called by `feature` through Write,
Reconcile, and the gate, and also runs on its own. A call carries intent and references to criteria (IDs and the spec
file), never the criteria's text; read the criteria from the spec. It never writes a statement: `spec` is the only
writer, so statements go back to the caller for `spec`.

## Route

| The call or request | Part |
| --- | --- |
| what deleting a feature would reach | [Ask](#ask) |
| write the code that meets the referenced criteria | [Write](#write) |
| code changed, or a feature starts from code | [Reconcile](#reconcile) |
| run the tests and evals that decide the criteria | [Gate](#gate) |

Run on its own, act as the workflow for the implementation set: Write, then Reconcile, then Gate, and hand the
statements to `spec` instead of writing them.

## Ask

On a feature to delete (R149), change nothing. Return the feature's code and tests, each part of that code another
feature also uses, and each place in other features' code, tests, or documents that refers to the feature.

## Write

1. Read each referenced criterion in the spec, and the spec's Non-goals.
2. Change the code and tests so each criterion is met. Change nothing the criteria do not reach. When the code is an
   agent skill (a `SKILL.md` and its folder), build or change it by `sdd2.skill-method`: load it with the `reference`
   skill of `cyber-agentkit`, or, when that cannot run, read its
   [default](references/sdd2.skill-method.default.md).
3. Return what changed: each file and symbol, and the criteria each serves.

### Write with a deletion

On a deletion (R150), remove the feature's code and tests that no other feature uses, and keep each part another
feature uses. Update the code and tests of other features that referred to what you removed. Return those changes, so
the workflow reconciles them as a change to the code.

## Reconcile

1. Induce statements from the code that changed. Name each source as a file and a symbol, and give each statement the
   state `induced`. A newer induction of a statement outweighs an older one.
2. Match each induced statement to the spec's statements: it is the same statement while it serves the same use case
   and judges the same thing. When you cannot tell, return it as a conflict for the Council.
3. Mark each purpose or goal you induced for the Council's approval before the spec gate.
4. Keep the rung consistent: the code's interfaces stay consistent with the rest of the code, and the code that uses a
   changed interface is updated to it. Return those updates with the change.
5. Decide whether the change is conservative: it is when the induced statements agree with every settled statement.
   Otherwise it hands off to `spec`.
6. Return, in order: what is for the Council (conflicts with settled statements, induced purposes and goals), the
   induced statements with their sources, and whether the change is conservative.

## Gate

Only the test runner decides whether a criterion is met; no subagent judges one.

1. Run the project's verify or test script, and the evals, over each functional criterion referenced from above.
2. A criterion holds when its tests or evals pass. A criterion with no test or eval is `unevaluated`. Return each
   verdict to the caller.
3. An eval whose verdict a model decides uses a judge model that did not write the work.
4. A failing eval-checked criterion, or a flaky test (its verdict changes on an unchanged state), counts only with a
   reproducing run attached. A failing deterministic test is its own evidence.
5. A failure already there is one that also fails at the change's base: run a deterministic test there, and reuse the
   verdict recorded at the base for an eval. Where no base verdict exists, it was already there when the change touched
   none of the criterion's inputs. Mark it `known-failing` with its reason, report it apart from the change's own
   failures, and do not let it fail the gate.
6. Record one row per criterion in the verdict record beside the functional spec (`<name>.verdicts.md` beside
   `<name>.spec.md`): the ID, the verdict (`holds`, `strained` with its kind per C22 of the criteria governance,
   `known-failing`, or `unevaluated`; `declined` comes only from the Council, per C24), the commit (HEAD) the check ran at,
   the date, and the unsettled statements a `holds` rests on. A later commit leaves a row standing only when
   `git diff <commit>..HEAD` touches none of the criterion's inputs (its spec file, its mapped code, or its check);
   otherwise the row reads as `unevaluated` (R82).
7. Pass only when the script passes and every referenced functional criterion is `holds` or `known-failing`;
   `unevaluated`, `strained`, and `declined` do not pass.

## Done when

- **C1.** No statement was written to a spec file; induced statements were returned to the caller.
- **C2.** Each induced statement names a file and a symbol, and each induced purpose or goal is marked for the
  Council.
- **C3.** No subagent judged a criterion, and the gate's verdict rows carry the commit the check ran at, and no failure without a reproducing run, where one is
  required, counted.
- **C4.** When the code a Write changed is an agent skill, it was built or changed by the method `sdd2.skill-method`
  names (by default, the `skill` skill of `cyber-agentkit`), not edited by hand.
- **C5.** On Ask with a feature to delete, the reply gave the feature's code and tests, each part another feature also
  uses, and each reference to the feature in other features' code, tests, or documents, and nothing changed.
- **C6.** On Write with a deletion, the feature's code and tests no other feature uses are gone, each part another
  feature uses remains, and the changes to other features' code and tests were returned.
