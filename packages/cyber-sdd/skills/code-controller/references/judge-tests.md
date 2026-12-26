<!-- ail 1.0; depends: ../SKILL.md#done-when -->

# Judge the tests, then seal them

The tests of project criteria are judged against them once the Write has completed them, and what passes is sealed, so a
later change to it is seen. The call names the project criteria and the test files the Write returned as complete.

1. Start the test judge, a subagent that wrote neither the tests nor the code, on a different model from the builder's
   when the harness has one. Give it the test files and the references to the criteria, not the code and no account of
   why the tests are as they are. It edits nothing. When no subagent can be started, judge and seal nothing, tell the
   Council the tests were not judged, and return them as not passed.
2. The judge grades every referenced criterion and every sealed test that changed, skipping none. It reports, per criterion, each mismatch with the file and line: a criterion with no test, a test that would
   pass while the criterion does not hold, a test that asks for more than the criterion says, and a test of how the code
   is split rather than what it does. Or none.
3. With findings, seal nothing and return them, for a Write that fixes the tests. A round is one grade; after four
   rounds with findings, return them for the Council.
4. With none, list every sealed test file of the feature, the ones from earlier changes included, and run
   `node <this skill's folder>/scripts/rules.mjs seal-tests <feature> <file>...`. Commit those files and the manifest it
   wrote, and nothing else, with a subject such as `test(archive): seal the tests`. When there is nothing to commit, the
   standing seal already holds these tests. Return the commit's full hash as the
   seal, with the files, the judge's model, and the round.

## A test finding

When the builder finds a sealed test wrong, the call names the test, the criterion, and the evidence. A new test judge,
given those and the criteria, answers one of:

- **the test is wrong:** return it for a Write that fixes it from the criterion, never from how the code behaves; then
  judge and seal again;
- **the test is right:** return why, naming the words of the criterion it checks;
- **the criterion is wrong or open:** return it, for `spec-controller`'s Write and, when it is settled, the Council.

## Done when

- **C32.** Tests were sealed only after a judge that wrote neither them nor the code reported no finding, and the seal is
  a commit holding the test files and the manifest `seal-tests` wrote.
- **C33.** A test finding was ruled on by a judge that did not build, and the reply says which of the three answers it
  reached.
