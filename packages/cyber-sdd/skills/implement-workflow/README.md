# implement

The workflow from the spec set to the implementation set: it reads `{spec}` and owns `{code, agent}`. The entry point,
`sdd`, runs it by name after a change to a feature's spec or code, or for criteria to implement, a feature to start
from its code, a failing check, or tests to derive. It routes the change between the `spec-controller` and `code-controller` controllers,
runs the gate, carries each project criterion's verdict to `spec-controller`'s Write, has the Oracle review every feature the
change touched, and hands off to the entry point. It writes no statement and judges no criterion itself, and it never
writes its inputs: the statements `code-controller` induces reach the spec through `spec-controller`.

It is called by name only (`By name only`, `user-invocable: false`): the Council reaches it through `/sdd:sdd` (pnpm install: `pnpm-cyber-sdd-2-sdd`).

## Research

- Record: the design of this workflow in
  [ADR-0038](https://github.com/cyberuni/cyber-sdd/blob/main/docs/adr/0038-sdd-v2-absorbs-sdd-v1-by-porting-the-loop-and-gates.md),
  the research topic
  [project-spec-criteria](https://github.com/cyberuni/cyber-sdd/tree/main/.research/project-spec-criteria), the
  parent project spec's R222, R223, and R228 to R230, and the feature's project spec in
  [packages/cyber-sdd/.agents/spec/implement](https://github.com/cyberuni/cyber-sdd/tree/main/packages/cyber-sdd/.agents/spec/implement).
- Prior art: the `sdd` plugin's `start-mission`, the first-generation conductor. It runs the same loop over a change
  request with a ledger and `.feature` suites; this skill ports the loop and the gates and drops both (ADR-0038).
- Name: the controller of the implementation set was `implement` until 9ea62b95, when it became `code` (both since renamed `implement-workflow` and `code-controller`). The workflow,
  `feature` and then `develop`, took the name `implement-workflow` with R223, and the Council's requests moved to the entry
  point, `sdd`.

## Declaration

`metadata.reads: "spec"` and `metadata.owns: "code agent"` in the front matter are this workflow's declaration; the
entry point finds it by `scripts/rules.mjs workflows` in the `sdd` skill (`src/workflows/lookup.spec.md`).
