<!-- ail 1.0; depends: ../SKILL.md#what-goes-back-to-the-caller, ../SKILL.md#the-loop, ../SKILL.md#done-when, gate.md -->

# A change of the spec, or code built along with it

Read when the caller runs this workflow after a change to a feature's spec set, such as a new feature's spec or an
edit of its statements, or when the request says that code was built along while the spec was written.

A request that carries on a failing gate or a judge finding, such as "its gate still fails" or "the judge still finds
CMT-1", is not a new change: follow [gate](gate.md), and run its `rules.mjs revisions` for that failure before any
Write (`implement-workflow.spec.md` E156).

## The loop for a change

1. **A change of the spec.** Route the references `spec-controller` returned down to `code-controller`'s Write as the loop's step 1 says
   (`implement-workflow.spec.md` E8, E12, E17, E18). A conservative change of the spec, such as a rewording or a split, changes
   no code and routes down only what is held: ask `code-controller` for the project criteria's verdicts again, answered from the existing
   verdicts, and report them (E9).
2. **Code built along while the spec was written** (`implement-workflow.spec.md` E179). Do this once the spec is ready.
   1. Call `code-controller`'s `Reconcile:` with that code first, before any call to `spec-controller`, unless the caller
      passed what one returned. Open no file of the feature before it returns, derive nothing yourself, and open only
      the files it names.
   2. Send what it returned to `spec-controller` in one `Reconcile:` for each feature it touches, saying that it comes
      from code built along. Send nothing when every statement matches one the spec holds.
   3. Return to the caller each question, a conflict with a settled statement with both outcomes: keep the code and
      approve the new statement, or keep the settled one and undo the code (E54). Send no Write that changes a settled
      statement until the Council's answer names that change (E158); the request that started the run is not that answer.
   4. When the spec's text changed, send `Ready:` as `SKILL.md`'s step 7 says, before any `code-controller` call that
      builds or gates (E162). Then ask `code-controller` which project criteria the code touches (E113).
3. **Run `code-controller`, carry the verdicts up, fan out, review, and hand off** as `SKILL.md` says. An issue filed
   for another feature names each of its criteria by reference, such as `restore#R1`, in the issue's body.

## Done when

- **C13.** The hand-off gives what the result does beside each criterion's verdict, and a conservative change of the
  spec changed no code.
- **C7.** The hand-off gives what the result does, and names every statement the run overrode, or says it overrode
  none.
