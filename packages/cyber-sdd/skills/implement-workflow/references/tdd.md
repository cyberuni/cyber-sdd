<!-- ail 1.0; depends: ../SKILL.md#the-loop, ../SKILL.md#done-when -->

# TDD mode

Read when the intent carries `TDD`, `node <this skill's folder>/scripts/rules.mjs config get mode` prints `tdd`, or a
feature has `.agents/spec/<feature>/tdd.json`, the mark of saved TDD work. It changes how `code-controller` writes, not
which steps run: the tests are still judged, and the gate still decides.

1. Add a `TDD` line to every `code-controller` Write call. When it returns that the runner cannot be used, give the caller
   that reason and stop: build nothing another way.
2. The gate replays every step itself. Add `--end-tdd` to the loop's `rules.mjs gate` call, so a passing gate also ends
   the cycles it replayed; a squash merge of a cycle not ended fails the next gate.
3. When the gate prints `brokenCycles`, it does not pass: send its problems to `code-controller`'s Write with the `TDD`
   line, and run the gate again. After four rounds, return them to the caller.
4. The hand-off names the held tests, which were never red, and each refactor that changed nothing, with its reason.

## Done when

- **C71.** A TDD run sent the `TDD` line with each Write and ran its gate with `--end-tdd`.
- **C72.** A run whose runner was refused built nothing and gave the reason.
