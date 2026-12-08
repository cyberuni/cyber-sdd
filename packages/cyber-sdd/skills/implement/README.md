# implement

Controls a feature's implementation set: it writes the code that meets the criteria referenced from above, induces
statements from code that changed, keeps the code's interfaces consistent, holds the feature's realization, and runs the tests and evals that decide whether the criteria are met, answering per design criterion. It is called by name by
[feature](../feature/README.md) only, never by the Council (the Council 2026-12-08, R216). It writes no statement; that is the `spec` skill.

## Research

- Record: the design spec in
  [packages/cyber-sdd/.agents/spec/implement](https://github.com/cyberuni/cyber-sdd/tree/main/packages/cyber-sdd/.agents/spec/implement)
  and the functional spec `implement.spec.md` beside this file.
- Prior art: the earlier `induce` placeholder (alias: backfill), which this skill absorbs, and the removed shared
  `reconcile` skill, dissolved into the controllers.
