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
2. **A change of the code or its tests.** The caller passes what `code-controller`'s Reconcile returned, its check
   included: derive nothing yourself and call no second Reconcile (parent R6). Only when the caller passed none, call
   the Reconcile first, before any call to `spec-controller`. Open only the files its return names.
   1. When every statement it returned matches one the spec holds and agrees with it, and no statement was edited, send
      `spec-controller` nothing and run only the implementation gate (E10). Otherwise send all it returned to
      `spec-controller` in one `Reconcile:`, saying it comes from a change of the code and whether
      the Council made it. `spec-controller` compares it with the spec from the top down and places what is derived (E15,
      E56); `implement-workflow` writes none (parent R228).
   2. Return to the caller each question it returns, such as a conflict with a settled statement, with both outcomes,
      keep the edit and approve the new statement, or keep the settled one and undo the edit (E54, E129), a tentative
      statement nothing above settles, behavior no goal explains, and a derived purpose or goal. Send no Write that
      changes a settled statement until the Council's answer names that change (E158); the request that started the run
      is not that answer. A question about a tentative statement of a code spec about how something is built does not
      stop the run: keep the code and the statement, and put the question in the hand-off (parent R342).
   3. Send each answer to `spec-controller`'s Write, quoted word for word. An answer that keeps the settled statement, or
      says nobody needs a behavior, also goes to `code-controller`'s Write to take that out of the code.
   4. Once every edit is placed, and before any `code-controller` call that builds from the spec, send `Ready:` for the
      spec as `SKILL.md`'s step 7 says (E162). A spec that is not ready holds back what is built from it, never the
      statements going up.

   A conservative change of the code changes no settled statement, and runs only the implementation gate (E10):
   `code-controller`'s verdicts still go to `spec-controller` as a Write that records them (E111) and changes no
   statement, and the hand-off says the spec gate did not run.

   **Fix each finding the gate marked quality**, conservative change or not, once `Ready:` has passed and each new
   criterion has its test (parent R231). Ask the Council nothing about it.
   1. Commit the edited code files as the Council wrote them, before the first fix, so the fix is its own commit.
   2. When no test covers the behavior the edit brought, have `code-controller`'s Write add one first, and see it pass
      against the edited code.
   3. Send the finding, one of naming or structure too, to `code-controller`'s Write as a fix that keeps that behavior,
      and run the gate as [gate](gate.md) says, with its round cap. The tests pass before and after the fix.
   4. When the fix would change behavior, or the rounds stop without a pass, restore those files from that commit
      (`git checkout <commit> -- <files>`) and put it to the Council in the hand-off, not as a question (E166).
   5. The hand-off names each file the fix changed, what changed, and why, or what was restored and why (E165).
3. **Run `code-controller`, carry the verdicts up, fan out, review, and hand off** as `SKILL.md` says. The hand-off of a change of
   the code gives the statements that changed (E33) and, for a conservative change, says that only the implementation gate ran and the spec gate did not (E10). An issue filed
   for another feature names each of its criteria by reference, such as `restore#R1`, in the issue's body.

## Done when

- **C13.** The hand-off gives what the result does beside each criterion's verdict, and a conservative change of the
  spec changed no code.
- **C14.** When the change of the code was conservative, no settled statement changed, the spec files are unchanged,
  only the implementation gate ran, and the hand-off says the spec gate did not run.
- **C39.** Each statement derived from the changed code was placed by `spec-controller` as derived, and the hand-off gives it; a
  derived, borrowed, or assumed statement it conflicted with was replaced, with the replacement recorded, a tentative one
  only where the level above favored the change; and a conflict with a settled statement went back for the Council with both outcomes, keep the edit and approve the new
  statement or keep the settled one and undo the edit, with no settled statement changed before its answer.
- **C83.** Each quality finding of a hand edit was fixed and named in the hand-off, with no question to the Council; the
  edit was committed as written before the fix, and restored where the fix would change behavior or did not pass.
- **C7.** The hand-off gives what the result does, and names every statement the run overrode, or says it overrode
  none.
