# code

Controls a feature's implementation set, its code and agent configuration, each with its own tests: it writes the code that meets the criteria referenced from above, induces
statements from code that changed, keeps the code's interfaces consistent, holds the feature's realization, and runs the tests and evals that decide whether the criteria are met, answering per design criterion. It also derives
tests from a spec, one native test per criterion ID, when `implement-workflow` asks for them (the Council 2026-12-09, Q222 O335). It is called by name by
the entry point, [sdd](../sdd/README.md), and the workflow, [implement](../implement/README.md), never by the Council (the Council 2026-12-08, R216). It writes no statement; that is the `spec-controller` skill.

## Research

- Record: the project spec in
  [packages/cyber-sdd/.agents/spec/code](https://github.com/cyberuni/cyber-sdd/tree/main/packages/cyber-sdd/.agents/spec/code)
  and the implementation spec `code-controller.spec.md` beside this file.
- Prior art: the earlier `induce` placeholder (alias: backfill), which this skill absorbs, and the removed shared
  `reconcile` skill, dissolved into the controllers.
