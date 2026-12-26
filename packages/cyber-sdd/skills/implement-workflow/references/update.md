<!-- ail 1.0; depends: ../SKILL.md#what-goes-back-to-the-caller, ../SKILL.md#the-loop, ../SKILL.md#done-when, gate.md -->

# A change of the spec or the code

Read when the caller runs this workflow after a change to a feature's spec set, such as a new feature's spec or an
edit of its statements, or after the Council edited its code or its tests.

After an edit of the code or its tests, open no file of the feature before `code-controller`'s Reconcile returns, and
never `realization.md`.

A request that carries on a failing gate or a judge finding, such as "its gate still fails" or "the judge still finds
CMT-1", is not a new change: follow [gate](gate.md), and run its `rules.mjs revisions` for that failure before any
Write (`implement-workflow.spec.md` E156).

## The loop for a change

1. **A change of the spec.** Route the references `spec-controller` returned down to `code-controller`'s Write as the loop's step 1 says
   (`implement-workflow.spec.md` E8, E12, E17, E18). A conservative change of the spec, such as a rewording or a split, changes
   no code and routes down only what is held: ask `code-controller` for the project criteria's verdicts again, answered from the existing
   verdicts, and report them (E9).
2. **A change of the code or its tests.** Call `code-controller`'s Reconcile on what changed first, before any call to `spec-controller`, even when you can see the edit conflicts with a statement: the conflict and the criteria it touches come from Reconcile's return. After it returns, open only the files its return names. Send each statement it induces to
   `spec-controller`, saying it comes from the Council's edit of the code; `spec-controller` places it as derived (E15, E56); `implement-workflow` writes none (parent R228). A statement Reconcile induces
   that conflicts with a settled one goes back to the caller for the Council, with both outcomes: keep the edit and approve the new
   statement, or keep the settled one and undo the edit (E54, E129). Send no Write that changes a settled statement
   until the Council's answer names that change (E158). The request that started the run is not that answer: the Council has not answered a conflict the run raises until it replies to it. A statement that conflicts only with unsettled statements
   replaces them, and `spec-controller` records the replacement (E55). A purpose or goal among them goes back to the caller
   before the spec's readiness check (E129). A conservative change of the code changes no settled statement, and runs only the
   implementation gate (E10): `code-controller`'s verdicts still go to `spec-controller` as a Write that records them (E111) and changes
   no statement, and the hand-off says the spec gate did not run.
3. **Run `code-controller`, carry the verdicts up, fan out, review, and hand off** as `SKILL.md` says. The hand-off of a change of
   the code gives the statements that changed (E33) and, for a conservative change, says that only the implementation gate ran and the spec gate did not (E10). An issue filed
   for another feature names each of its criteria by reference, such as `restore#R1`, in the issue's body.

## Done when

- **C13.** The hand-off gives what the result does beside each criterion's verdict, and a conservative change of the
  spec changed no code.
- **C14.** When the change of the code was conservative, no settled statement changed, the spec files are unchanged,
  only the implementation gate ran, and the hand-off says the spec gate did not run.
- **C39.** Each statement derived from the changed code was placed by `spec-controller` as derived, and the hand-off gives it; an
  unsettled statement it conflicted with was replaced by the newer induction, with the replacement recorded; and a
  conflict with a settled statement went back for the Council with both outcomes, keep the edit and approve the new
  statement or keep the settled one and undo the edit, with no settled statement changed before its answer.
- **C7.** The hand-off gives what the result does, and names every statement the run overrode, or says it overrode
  none.
