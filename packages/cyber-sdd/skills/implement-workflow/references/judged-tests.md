<!-- ail 1.0; depends: ../SKILL.md#roles, ../SKILL.md#the-loop, ../SKILL.md#done-when -->

# Judged tests

Read on every run that adds or changes a project criterion, or a test that decides one. The builder completes the tests,
a cold judge checks them against the criteria, and a script then sees any change to them. A run that changes neither,
such as a refactor or a code fix against unchanged tests, judges nothing, and only step 4 applies.

1. Before any Write, take each feature's standing seal: `git log -1 --format=%H -- .agents/spec/<feature>/sealed-tests.json`.
   When it prints one, add `sealed: tests in the manifest, seal <commit>` to every `code-controller` call.
2. When `code-controller`'s Write returns the tests complete, send `Judge tests: <references>; <test files>` to
   `code-controller`. With findings, send them to Write and judge again; after four rounds with findings, return them to
   the caller and stop.
3. With none it returns a new seal, which replaces the standing one. No gate runs on tests that are not yet judged.
4. **Before each gate,** for each feature with a seal, run
   `node <this skill's folder>/scripts/rules.mjs check-seal <feature> --seal <commit>`. When it exits 1, the sealed tests
   changed: send `Judge tests:` for their criteria, which seals anew when they pass. Until then every criterion those
   tests decide is `unevaluated`, so give `unevaluated` for each to `rules.mjs gate`.
5. **A test finding.** When Write returns one, send `Judge tests: finding <test> <criterion>: <evidence>`. A wrong test
   goes back to Write and is judged again; a right one goes back to Write with the judge's reason; a criterion that is
   wrong or leaves the question open goes to `spec-controller`'s Write, and to the Council when it is settled. After four
   findings on one test, return it to the caller for the Council.
6. The hand-off names the seal, the result of the last `check-seal`, and each test finding with how it ended.

## Done when

- **C69.** Each added or changed criterion's test was judged before the first gate, `check-seal` ran before each gate, and
  no criterion passed on a changed sealed test that was not judged again.
- **C70.** Each test finding went to the judge of the tests, and the hand-off names its outcome.
