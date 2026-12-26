<!-- ail 1.0; depends: ../SKILL.md#done-when -->

# Derive tests

<!-- ail depends: need-check.md, builders.md -->

Loaded by the `code-controller` skill's Derive tests part, on a Write from `implement-workflow` that asks for the tests of referenced
criteria (code-controller.spec.md E116 to E118). Moved from the `spec-controller` skill (the Council 2026-12-09, Q222 O335).

Follow [the need check](need-check.md) for each change, and before returning a question for the Council.

On a Write that asks for the tests of referenced criteria, derived from their spec (code-controller.spec.md E116 to E118), follow
this file. Each test is built by `cyber-sdd.builder.code.test`, or by
`cyber-sdd.builder.agent.test` for a skill's eval cases, as [builders](builders.md) says. Change no code but tests, and return each criterion that
cannot become a test, or whose test would change, to the caller.

Build each test by `cyber-sdd.builder.code.test`, or by `cyber-sdd.builder.agent.test` for a skill's eval cases, so the `<spec> E<n>:` title
convention of the first is met on this route too. Build tests from the referenced criteria, one test or group per criterion ID, as native, deterministic tests of the
project's own test stack. Put the criterion ID in the name of its test or group. Do not write a feature file for an
agent to run: an agent running prose scenarios spends tokens on every run and cannot be relied on to follow them. A
criterion of a skill-instruction use case is the exception: write an eval case for it, which an eval run of the skill
checks (E116). Any other criterion that cannot become such a test goes back to the caller, for `spec-controller`'s Write, instead
of a guessed test (E117).

Only a criterion that states no checkable outcome goes back. A criterion with no edge in the realization yet still gets
a test named by its ID, because the test is derived from the criterion, not from an edge (E116). An input shape the
spec leaves open, such as how an open pull request is marked, is pinned in the test, as the next paragraph says, and
the criterion is not returned for it.

Lower-rung writes may add, never change. A test that pins an encoding the spec leaves open, such as the exit code for
an outcome, is the build adding to a lower rung: a minor change, made freely. Changing what an existing test
asserts is a breaking change: return it to the caller for the owner instead of making it (E118).

When the tests are written, run `node <this skill's folder>/scripts/rules.mjs check <spec folder> --tests <test
file or folder>...` and read its V12 line: every criterion ID, except those of a skill-instruction use case, names a
test or group, and no `.feature` file was added. Return the tests written, by criterion ID, and each criterion sent
back with why.

## Done when

- **C18.** After Derive tests, every referenced criterion ID except those of a skill-instruction use case names a test
  or group in the project's own suite, no `.feature` file was added for an agent to run, and no existing test's
  assertion changed.
