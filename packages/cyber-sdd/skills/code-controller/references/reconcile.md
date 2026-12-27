<!-- ail 1.0; depends: ../SKILL.md#done-when -->

# Reconcile

<!-- ail depends: need-check.md, record-entries.md, judge.md, ref:cyber-sdd.architect -->

Record the Council's hand edit of a code spec first, as [record-entries](record-entries.md) says (E139).

For a feature that starts from its code, that code takes the place of the change: do steps 1 to 3, 6, and 7, and change
nothing (UC4).

Follow [the need check](need-check.md) for each change, and before returning a question for the Council.

1. Induce statements from the code that changed. Give each statement the state `derived`, its source file in `sdd.from`, and the symbol in its record entry. A newer induction of a statement outweighs an older one.
2. Match each derived statement to the spec's statements: it is the same statement while it serves the same use case
   and judges the same thing (code-controller.spec.md E18). One that no spec statement matches is a new statement: return it
   as new (E19). When you cannot tell, return it as a conflict for the Council (E20).
3. Mark each purpose or goal you derived for the Council's approval before the spec's readiness check.
4. Run `node <this skill's folder>/scripts/rules.mjs concerns`, and compare the changed code with each settled
   architecture statement it prints. Then keep the rung consistent: the code's interfaces stay consistent with the rest of the code, and the code that uses a
   changed interface is updated to it. Return those updates with the change.
   What the change got wrong against a settled architecture concern is reconciled within the change: the concern
   outranks the code, so bring the changed code back in line with it and return what you changed (code-controller.spec.md
   E26). Do it without asking, also when the Council asked for the change: asking for what the code does is not asking to
   amend the concern. Keep what the change does, and move only the part that departs, such as a file write into a function
   the caller passes in. A departure the change did not cause, such as one already in other code, is proposed apart from the change
   and left unchanged (E27).
   **A hand edit of the code is checked in this same call by the project's script, and by nothing else of the gate**
   (`sdd.spec.md` E144): a change the Council, a bot, or anyone made to the code outside this skill's Write. Its caller sends no `Gate:` for it here. Run the verify or test script, and each eval it does
   not run, over the criteria the edit touches, and mark each failure **old spec** or **other**: old spec only when a
   statement from step 1 contradicts or replaces the criterion and the check fails at an assertion about the behavior
   that statement changes (E156). A criterion nothing checks is not a failure. Change no test, start no judge, record no
   verdict row, and leave a departure from the architecture in the code, skipping the paragraph above and step 5: the
   workflow's gate does those once, after the spec is placed (E157), and asks what step 5 would about a tentative statement
   (E159). Do this before step 6. A feature that starts from its
   code has no such check.
5. Check the changed code's structure against the architecture with the judge (E25, E125), one cold reader, as
   [judge](judge.md) says: it grades each changed piece against its builder reference and `cyber-sdd.architect`,
   and reports each departure it finds, with the file and the concern. Reconcile what it reports as step 4 says. When no subagent can be started, review
   nothing yourself and tell the Council the changed code was not judged, as judge step 4 says (E134).
   A tentative statement of a code spec about how something is built, which the change contradicts and no statement
   above settles, stays as it is, and so does the code: return it as a question for the final report, with a
   recommendation and the commit, marked as not stopping the work (parent R342).
6. Decide whether the change is conservative: it is when the derived statements agree with every settled statement.
   Conservative or not, the derived statements are still returned (step 7): conservative only says none of them
   conflicts.
7. Return to the caller, in order: the conflicts with settled statements, each naming only the smallest set of
   statements that conflict, as code-controller.spec.md E22 says, and the derived purposes and goals; the derived
   statements with their sources; whether the change is conservative; each departure proposed apart from the change, with its
   file (step 4); and for a hand edit of the code, each failing
   criterion with its mark, and whether the check passes. Return every statement you derived, each with the spec
   statement it matches, if any: one that agrees with an existing statement is still returned. A failure that is not old
   spec is for the Council, and no workflow runs over it.
8. For a hand edit of the code of a feature that has a spec, hand your statements to the run. Run
   `node <this skill's folder>/scripts/rules.mjs carry start <feature>...`, naming every feature the edit touches: this
   call opens the run, and no other skill does. When it says a run is already open, do what it says, and go on with that
   run only when this call came from it. When the run is at `derive`, run
   `carry done derive --answers '<json>'` with the statements of step 7, and with what the call said in this session:
   why the change was made as `said`, and the Council's words asking for it as `council`, each word for word, with where.
   When `carry start` says no code changed since the spec, there is no run: start none and return your statements. When
   `derive` refuses a source because it did not change since its spec, run `carry drop <feature>...`: leave no run you opened for such code.
   End the return with the `last` line the script printed, as printed; when it names a skill to load, load it next. The run says what the Council is asked, and when:
   in the return, name a contradiction as a contradiction, never as one for the Council, and ask the Council nothing
   about it.

## Done when

- **C2.** Each derived statement has its file in `sdd.from`, its symbol in its record entry, and each derived purpose or goal is marked for the
  Council.
- **C37.** A hand edit of the code had the project's script run in the Reconcile call, with no judge and no verdict row,
  and its return gave each failure's mark, ending with the run's `last` line when the feature has a spec.
