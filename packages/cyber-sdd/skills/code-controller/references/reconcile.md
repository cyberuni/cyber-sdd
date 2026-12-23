<!-- ail 1.0; depends: ../SKILL.md#done-when -->

# Reconcile

<!-- ail id: reconcile; depends: need-check.md, record-entries.md, judge.md, ref:sdd.architect -->

Record the Council's hand edit of a code spec first, as [record-entries](record-entries.md) says (E139).

For a feature that starts from its code, that code takes the place of the change: do steps 1 to 3, 6, and 7, and change
nothing (UC4).

Follow [the need check](need-check.md) for each change, and before returning a question for the Council.

1. Induce statements from the code that changed. Give each statement the state `induced`, its source file in `sdd.from`, and the symbol in its record entry. A newer induction of a statement outweighs an older one.
2. Match each induced statement to the spec's statements: it is the same statement while it serves the same use case
   and judges the same thing (code-controller.spec.md E18). One that no spec statement matches is a new statement: return it
   as new (E19). When you cannot tell, return it as a conflict for the Council (E20).
3. Mark each purpose or goal you induced for the Council's approval before the spec's readiness check.
4. Keep the rung consistent: the code's interfaces stay consistent with the rest of the code, and the code that uses a
   changed interface is updated to it. Return those updates with the change.
   What the change got wrong against a settled architecture concern is reconciled within the change: the concern
   outranks the code, so bring the changed code back in line with it and return what you changed (code-controller.spec.md
   E26). Do it without asking, also when the Council asked for the change: asking for what the code does is not asking to
   amend the concern. Keep what the change does, and move only the part that departs, such as a file write into a function
   the caller passes in. A departure the change did not cause, such as one already in other code, is proposed apart from the change
   and left unchanged (E27).
5. Check the changed code's structure against the architecture with the judge (E25, E125), one cold reader, as
   [judge](judge.md) says: it grades each changed piece against its builder reference and `sdd.architect`,
   and reports each departure it finds, with the file and the concern. Reconcile what it reports as step 4 says; when
   the gate's judge already graded these pieces, do not ask a second reader. When no subagent can be started, review
   nothing yourself and tell the Council the changed code was not judged, as judge step 4 says (E134).
6. Decide whether the change is conservative: it is when the induced statements agree with every settled statement.
   Conservative or not, the induced statements still go to `spec-controller` (step 7): conservative only says none of them
   conflicts.
7. Return, in order: what is for the Council (conflicts with settled statements, each naming only the smallest set of
   statements that conflict, as code-controller.spec.md E22 says, and induced purposes and goals), the
   induced statements with their sources, and whether the change is conservative. Return every statement you
   induced, each with the spec statement it matches, if any: one that agrees with an existing statement is still
   returned, so `spec-controller` reconciles it.

## Done when

- **C2.** Each induced statement has its file in `sdd.from`, its symbol in its record entry, and each induced purpose or goal is marked for the
  Council.
