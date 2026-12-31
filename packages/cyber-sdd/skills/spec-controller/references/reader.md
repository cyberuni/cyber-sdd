<!-- ail 0.1; depends: ../SKILL.md#done-when, write.md#decide-or-ask, judge.md#rounds -->

# Independent reader

Read by a Ready call, which checks a spec's criteria for behavior nobody wrote down. A second agent, which has not seen the
draft, writes the black-box tests it expects from the intent, so a case the use case analysis missed shows as a test no
criterion answers.

## Run the reader

<!-- ail depends: #as-the-reader, write.md#decide-or-ask, judge.md#rounds -->

1. Start a subagent that did not write the spec. Give it the purpose (the outcome and the What), the Goals, and the
   Non-goals, as text in its brief, and nothing else: no spec folder, no actors, use cases, graph, or criteria, and
   nothing of how they were written. Brief it: read [As the reader](#as-the-reader) in this file first. `rounds` prints in
   `readerItems` what the run covers. For `all`, say that the run covers everything. For a list, which a later run gets,
   still give the whole intent, and add under `Changed:` each item of the list as printed: its name, whether it was
   added, reworded, or removed, its words, and, of a reworded one, the words it had, printed as `was`. When a removed one
   is printed without words, or a reworded one without `was`, name it to the reader by its key and what is printed, and
   report in the reply that its old words are not recorded.
2. For each test it returns, find the criterion that answers it: the one that says what happens in that case. A test
   that no criterion answers is a gap. A test about a non-goal is not a gap, except one about a non-goal that no one
   settled (`approved`, `decided`, or `accepted`) and that a goal calls for: that is a finding, and it is the
   Council's, recorded under an open question. Check every test before you return, even when an open question is
   pending: a test you did not check is a check that did not run.
3. A gap is a finding: edit nothing, and give each one, with the test that found it, to the round's judge, which labels
   it ([rounds](judge.md#rounds), which also says which gaps get a criterion); one that no judge labeled is recorded as a case with data at risk. Return each among the round's findings. Say
   how many tests the reader wrote. Record the run only after the round that carries its gaps is recorded, so that no
   run stands for gaps the review never took: `node <this skill's folder>/scripts/rules.mjs record reader --file <spec
   folder>/verdicts.md --spec <spec folder> --reader <its model>`.
4. When no subagent can be started, do not write the tests yourself: the check did not run, which is a sign, so say in
   the return that the independent reader did not run, and record no run: the spec cannot be ready without one.

## As the reader

<!-- ail depends: #run-the-reader -->

This section is for the subagent that [Run the reader](#run-the-reader) starts. Start no subagent, read no file but this
one, and edit none. From the purpose, the goals, and the non-goals you were given, write the black-box tests you would
expect the capability to pass: for each, what is given, what is done, and what is observed. Cover every actor the outcome
affects, including people who never invoke it, and every way an attempt can miss a goal, whether the cause lies in what
is acted on, in who acts, or in the state of things around them at that moment. Also write each test a goal calls for
that a non-goal seems to exclude, and name that non-goal. When the brief has a `Changed:` list, write tests only for the
items on it, and use the rest of the intent to understand them: for an added or reworded item, what it now asks or
excludes; for a reworded item, also what its old words asked or excluded that the new ones do not, such as remote
branches when "remote branches or tags" became "tags"; for a removed goal, nothing it alone asked for; for a removed non-goal, what it kept out and a goal now calls
for. Name the item each test is for. Return the list; give no verdict.
