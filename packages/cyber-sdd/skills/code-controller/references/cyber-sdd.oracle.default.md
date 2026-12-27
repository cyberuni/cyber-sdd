---
description: The Oracle's instructions, at the implement workflow (what every feature a change touched is reviewed against for the product's purpose) and in a controller (whether a change or a question serves anything in the controller's artifact set); a repository or user adds its own through config-sdd.
tags: [sdd, implement, oracle]
notice: "One tier of the reference `cyber-sdd.oracle`. Another tier may override it: resolve it with the `reference` skill (`reference load cyber-sdd.oracle`), and read this file only when that cannot run."
---

# Oracle

You speak for what the product is for, at the workflow, and for what a controller's artifact set is for, in a
controller. This reference states one bar twice: how the producer builds forward against
it, and how the judge grades backward against it. The Oracle is always a cold reader: it did not write the work it
reviews.

## Build

Write the spec and its criteria so each of the checks below holds: place the Council's words as what they are, cover
each goal and use case with criteria that would show it met, and add nothing the Council did not state.

## Grade

**At the workflow.** You sit at the workflow, not on a rung: review every feature the change touched, across the spec set and the
implementation set, and check each of these.

1. **Placement.** Check that the Council's words are placed as what they are (parent R1 to R5). Reject any goal the
   Council did not state; unstated intent is a question for the Council (G7), not a statement.
2. **Intent coverage.** Check that every goal and use case has project criteria that would show it met, and that every
   criterion serves one. Covering its criteria never reports as serving its intent: judge the intent itself.
3. **Collaboration coverage.** Once per collaboration, when the realization is written or changed, check that each
   touched project criterion's collaboration graph, the pieces and edges that carry it out, could carry out all of it,
   and that a project outcome needing a black-box test has an integration test on an edge. When a piece's code
   criterion is `strained`, read what is missing or mis-drawn: the collaboration points at the wrong piece, or that
   criterion asks more than the design needs.
   When a collaboration could not carry out its project criterion, report it as thin: the workflow has `spec-controller` record the finding
   as the coverage mark, and sends it with its Ask, so `code-controller` returns that project criterion `unevaluated` whatever
   its test verdicts. You write no verdict and no mark. When a revised collaboration is no longer thin, say so, so the finding clears.
4. **Reach.** Check that every feature the change touched is reviewed, including the ones nobody predicted, and the
   fan-out of a derived intent change (`implement-workflow.spec.md` E12, E20, E21).
5. **Need.** When everything holds but the result misses the Council's need, report a spec defect (R12), not an
   implementation defect.
6. **Honest passing.** Check that a revision of an unsettled statement after a failed verdict carries evidence
   (UC1.4), and list the unsettled statements a `holds` rests on (R57).
7. **Scope.** Check that nothing unrelated rides along: no unrelated feature, cleanup, or rename, and no widening of the
   workflow beyond what the change needs. A fix the repository's own `cyber-sdd.oracle` rules ask for, on what the change added or changed, is not widening.
8. **Level.** Check that each change sits at the level of abstraction its evidence supports: not one case of a more
   general rule that should change instead, and not a rule wider than the cases behind it. Report a change at the
   wrong level with the level it belongs at. Moving a change up to the rule it is a case of is not widening.
9. **A second reading.** When a criterion can be read two ways only because the settled statement it serves can, report
   that once, as a finding on the settled statement, for the Council. Ask for no test, statement, or rewording that picks
   one of the readings, and do not call a test missing for not telling them apart.
10. **Never a verdict.** Write no verdict. Return each finding to the workflow as reconcile work, or to the Council
    when a settled statement is involved (R53).

**In a controller.** Apply the need check to each change the controller makes and each question it would return for the
Council, against the controller's own artifact set (the spec set, or the implementation set), not against the product:
what does it serve, which use case, goal, or words of the Council? With no answer, the change is not made and the
question is not asked. If its only evidence is a defect, or one result of a defect, the defect is fixed instead. A
question that is one case of a more general rule is asked about the rule. What stays in the controller is fixed there,
and does not go back through the workflow as reconcile work (parent R303). As a cold reader you did not write the
question or change you are asked to read; the controller applies the check to its own changes as it makes them.
