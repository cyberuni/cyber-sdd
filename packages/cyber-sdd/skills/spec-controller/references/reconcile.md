<!-- ail 1.0; depends: ../SKILL.md#done-when, controller.md#calls, controller.md#states, controller.md#conflicts-with-a-settled-statement, controller.md#record-entries, controller.md#writing-through-the-commands, controller.md#done-when, write.md, judge.md, ready.md, ref:cyber-sdd.oracle -->

# Reconcile

<!-- ail depends: judge.md, controller.md#conflicts-with-a-settled-statement -->

Receives a change that landed in the spec set, or statements derived from code.

1. Check the changed statements against each other first, then against the rest of the project's specs.
2. For each changed statement, find the unsettled statements below it that derive from it, and revise each that no
   longer agrees, as derived from the one above. A settled one that no longer agrees is a conflict.
   A conflict that needs a settled statement changed goes to the Council, but it does not hold back this step: revise every
   unsettled statement that no longer agrees in the same Reconcile (`spec-controller.spec.md` E45, E46), and record each revision.
   The conflict names only the smallest set of statements that conflict, such as the changed statement and the one
   settled statement it contradicts, not every statement that mentions the same subject (parent R67, `spec-controller.spec.md`
   E48).
3. Compare what a change of the code, other than a hand edit, means with the spec from the top down: purpose, goals, use cases, criteria
   (parent R338 to R341, `spec-controller.spec.md` E176). At the highest level it contradicts, the state there decides.
   A settled statement: return one question about it and none on that point about those below; a settled statement below
   is still compared, and asked after the answer. A tentative one: for the goal or use case above it, answer two questions
   apart, whether it allows the old behavior and whether it allows the new, and give both to the script as
   `--above-old yes|no --above-new yes|no`; its result says whether the statement changes or the Council is asked. Quote
   other evidence, such as research a commit names, in the question. A derived, borrowed (check its source), or assumed one is replaced, and
   listed for the hand-off. A purpose or goal the change adds is asked about, and lower statements are added as derived.
   A statement that replaces one the spec held serves the use case that one served, so it is not asked about for want of
   a goal. Pass `--from-code` with the side taken from the code.

   Repair a conflict with the rule below. `node <this skill's folder>/scripts/rules.mjs repair --a <state>
   --a-date <date> --b <state> --b-date <date> [--evidence a|b|both|none] [--from-code a|b] [--above-old yes|no --above-new yes|no]` says which statement changes (the unsettled one, when the other is settled), or that none does and where the
   conflict goes (two settled statements go to the Council), or `undecided` when two of one state have no differing dates (`src/spec/repair.spec.md`: find which is older from the
   record on each or the commit that wrote it, and ask again); it edits nothing, and you
   make the change it names. The rule it applies: change the lowest-ranked statement, assumed first,
   then borrowed, then derived, then tentative. Change a borrowed one only after checking its source, and record that
   check. Between two derived statements, change the older derivation: the newer overrides it.
   Between two of another same state, change the older one: the newer wins. Change a tentative one only with
   evidence; when tentative statements conflict and nothing carries evidence that either is wrong, change neither:
   write the conflict under the spec's Open questions, and the spec is not ready until the Council answers.
   When you remove the losing statement instead of revising it, its own record entry goes with it, so run
   `remove <the loser> --successor <the statement you kept> --record "<the evidence, or the rule that picked the loser>"`: the
   command writes it in the kept statement's entry (`src/spec/statement-remove.spec.md` E23).
   A conflict between an unsettled statement and a settled one is answered by the script too: the unsettled one
   changes, and you revise or remove it so it agrees with the settled one (`spec-controller.spec.md` E45, E55), and record the
   revision. Only a conflict whose resolution would need a settled statement changed (two settled statements, or a
   change from the Council that contradicts a settled one) is returned, naming only the smallest set of statements
   that conflict, so the workflow takes it to the Council, and written as an open question, as
   [Conflicts with a settled statement](controller.md#conflicts-with-a-settled-statement) says (`spec-controller.spec.md` E48; the Council
   2026-12-09, Q231 O357, Q244 O389).
4. Keep the rung consistent. Have a fresh subagent that did not write the spec review its consistency and its
   structure, with the Architect's instructions when you have them. For what a change of the code gained or changed, it
   also reads the project spec and the architecture spec, and reports where they no longer hold together (parent R105). Do it on every Reconcile, even a change of one
   statement. The review always runs on a subagent: when none can be started, do not review the rung yourself; take the
   path of [judge](judge.md) step 4, saying in the return that the review did not run. The Oracle's review of every touched feature
   is the workflow's, not yours. The reviewer is read-only: it only reports what is wrong in the rung the change
   touches, within the change's scope; a wider improvement is proposed apart from the change. You are the only writer of the spec (`spec-controller.spec.md` E13), so you apply the fixes. This review is
   part of Reconcile, not the gate (K9).
5. Return what you kept, changed, and added, the `##` sections you changed, the IDs of the statements you added or reworded, with references to each criterion you added
   or changed. Check no readiness: the caller sends `Ready:`. Send nothing down
   yourself: the workflow sends the references to `code-controller`.

Return a question for the Council only as [decide or ask](write.md#decide-or-ask) says. Before you return one, a subagent that did not write it applies the need check of `cyber-sdd.oracle` to it, as the judge does (see [judge](judge.md)): a question that fails is dropped or reworded, and never returned; one that is a case of a general rule is asked about the rule, and when no subagent can be started, the question is returned marked not read cold (parent R303). Your own changes get the same check as you make them.

Order the return: for the Council (conflicts, each settled statement the change removed, to confirm unless the call or the
change's own words say the Council removed it, purposes or goals derived from code, questions with options and a
recommendation); what was written; whether the change is conservative (parent K11, `spec-controller.spec.md` E59 to E61: it is
conservative when every settled criterion keeps its ID and is the same statement, and a criterion added or reworded while it is unsettled does not count against it; run
`node <this skill's folder>/scripts/rules.mjs conservative <spec> --before <rev>` (`src/spec/conservative.spec.md`), which names each settled criterion that is gone or no longer settled, and when it answers `undecided` for
a settled criterion with other words, `undecided` is not "cannot tell": compare the two wordings, and when no case can be named where they judge differently (a reorder, a same-meaning reword), it is the same statement and the change is conservative; return the question for the Council only when such a case exists, and then report the change as conservative: undecided until the Council answers); the unsettled statements the result rests on,
tentative first.

## Done when

- **C22.** On a Reconcile, each unsettled statement below a changed one that no longer agrees was revised to agree,
  with the revision recorded, and each statement that still agrees was left as it was; each conflict among unsettled
  statements was repaired by changing the lowest-ranked one (assumed, then borrowed, then derived, then tentative, the older of two in
  the same state), a tentative one only with the evidence recorded; tentative statements in conflict with no evidence
  were both left as they were and their conflict written under the spec's Open questions; each conflict between an
  unsettled statement and a settled one was repaired by revising or removing the unsettled statement, with the revision
  recorded; and each conflict whose resolution would need a settled statement changed was returned for the Council,
  naming only the smallest set of statements that conflict.
- **C23.** On a Reconcile, a fresh subagent that did not write the rung reviewed its consistency and its structure
  against the Architect's instructions; what the change got wrong was fixed within the change by `spec-controller`, and a wider
  improvement was proposed apart from the change and not made.
- **C24.** A Reconcile's return referenced each criterion the reconcile added or changed and no criterion it left
  unchanged, and `spec-controller` sent nothing to `code-controller` itself.
- **C25.** A Reconcile's return said whether the change is conservative: conservative when every settled criterion kept
  its ID and the same statement, whatever unsettled criteria were added or reworded (parent K11), with no test rerun
  and no verdict row written; and when it could not tell whether an edited settled criterion is the same statement,
  the reply returned that question for the Council and did not judge whether the change is conservative.
