<!-- ail 0.1; depends: ../SKILL.md#what-goes-back-to-the-caller, ../SKILL.md#the-loop, ../SKILL.md#done-when, gate.md -->

# A change of the spec

Read when the caller runs this workflow after a change to a feature's spec set, such as a new feature's spec or an
edit of its statements.

A request that carries on a failing gate or a judge finding, such as "its gate still fails" or "the judge still finds
CMT-1", is not a new change: follow [gate](gate.md), and run its `rules.mjs revisions` for that failure before any
Write (`implement-workflow.spec.md` E156).

## The loop for a change

1. **A change of the spec.** Route the references `spec-controller` returned down to `code-controller`'s Write as the loop's step 1 says
   (`implement-workflow.spec.md` E8, E12, E17, E18). A conservative change of the spec, such as a rewording or a split, changes
   no code and routes down only what is held: ask `code-controller` for the project criteria's verdicts again, answered from the existing
   verdicts, and report them (E9).
2. **Run `code-controller`, carry the verdicts up, fan out, review, and hand off** as `SKILL.md` says. An issue filed
   for another feature names each of its criteria by reference, such as `restore#R1`, in the issue's body.

## Done when

- **C13.** The hand-off gives what the result does beside each criterion's verdict, and a conservative change of the
  spec changed no code.
- **C7.** The hand-off gives what the result does, and names every statement the run overrode, or says it overrode
  none.
