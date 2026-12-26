<!-- ail 1.0; depends: ../SKILL.md#roles, ../SKILL.md#the-loop, ../SKILL.md#done-when -->

# Judged tests

Read on every run that adds or changes a project criterion, or a test that decides one. The builder completes the tests,
a cold judge checks them against the criteria, and a script then sees any change to them. A run that changes neither,
such as a refactor or a code fix against unchanged tests, judges nothing, and only step 4 applies.

1. Add `sealed: <the files in .agents/spec/<feature>/sealed-tests.json>` to every `code-controller` call for a feature
   that has that manifest.
2. When `code-controller`'s Write returns the tests complete, send `Judge tests: <references>; <test files>` to
   `code-controller`. With findings, send them to Write and judge again; after four rounds with findings, return them to
   the caller and stop.
3. With none it seals them, which replaces the standing seal. No gate runs on tests that are not yet judged.
4. **A broken seal goes back to the judge,** whoever changed the test. `rules.mjs gate` prints `brokenSeals` and does
   not pass, and `node <this skill's folder>/scripts/rules.mjs check-seal <feature>` shows one feature's seal before then.
   On either, send `Judge tests:` for their criteria, which seals anew when they pass, and run the gate again.
5. **A test finding.** When Write returns one, send `Judge tests: finding <test> <criterion>: <evidence>`. A wrong test
   goes back to Write and is judged again; a right one goes back to Write with the judge's reason; a criterion that is
   wrong or leaves the question open goes to `spec-controller`'s Write, and to the Council when it is settled. After four
   findings on one test, return it to the caller for the Council.
6. The hand-off names each new seal, each broken seal the gate printed, and each test finding with how it ended.

## Done when

- **C69.** Each added or changed criterion's test was judged before the first gate, and no run passed a gate that printed
  `brokenSeals`.
- **C70.** Each test finding went to the judge of the tests, and the hand-off names its outcome.
