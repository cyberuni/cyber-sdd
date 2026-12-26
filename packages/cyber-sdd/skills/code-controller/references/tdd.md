<!-- ail 1.0; depends: write.md, ../SKILL.md#done-when, ref:cyber-sdd.architect -->

# Write with TDD

Read when the call carries a `TDD` line, in place of steps 3 and 4 of [write](write.md). One cycle is one criterion, all
its tests together. The script runs the tests and commits each step, so a step counts only when the script takes it. Each
command is `node <this skill's folder>/scripts/rules.mjs tdd ...`.

1. Once, before any code or test change, run `tdd start <feature>`. When it refuses the runner, change nothing, return its
   reason, and stop. When it says a cycle is already open, the work was saved: run `tdd check <feature>` and go on after
   its `last` step.
   Then write each statement held in `for-code.md` into the code spec of its piece and `release` it, as step 3 of
   [write](write.md) says; each is a criterion this Write adds.
2. For each criterion this Write adds or changes, in order, update the piece's code spec, then:
   1. **Red.** Write all its tests, the criterion's ID opening each title, and only the empty stubs they need, each
      throwing `not implemented`. Run `tdd step <feature> --phase red --name <ID> --file <test file>... [--stub <file>]...`.
      The script lists the tests that already pass as held. A load, syntax, or import error is not red: fix the test or
      the stub. When every test of the criterion already passes, run `--phase kept` instead and go to the next criterion.
   2. **Green.** Change code only, until the tests pass. Run `tdd step <feature> --phase green --name <ID> --file <the same files>`.
      A test found wrong here ends nothing: finish the step another way only by a test finding (see [write](write.md)).
   3. **Refactor, as the Architect.** Load `cyber-sdd.architect` with the `reference` skill of `cyber-agentkit` again. Look at all
      the code this change has built so far, and improve its structure, or decide nothing needs it. Restructure nothing
      outside the change's reach; return a problem there as a question for the Council. Run
      `tdd step <feature> --phase refactor`, with `--reason <why nothing needs it>` when you changed no code.
3. A step commits the changed code and tests, and a new file only when `--file`, `--stub`, or `--add <file>` names it;
   `--leave <file>` keeps one out. Markdown, specs, and records are never committed by a step: commit them yourself as
   usual. Change no other code between steps.
4. Return the held tests and each refactor's reason with what you wrote. Do not run `tdd end`: the caller's gate ends
   the cycle.

## Done when

- **C34.** Each criterion went red, green, and refactor through the script, or was recorded as kept, and the return lists
  the held tests.
- **C35.** Each refactor was done as the Architect over the change's code, and improved it or recorded why nothing needed it.
