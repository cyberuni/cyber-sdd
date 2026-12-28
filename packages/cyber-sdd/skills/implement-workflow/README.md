# implement

The workflow from the spec set to the implementation set: it reads `{spec}` and owns `{code, agent}`. The entry point,
`sdd`, runs it by name after a change to a feature's spec, after a hand edit of its code, or for criteria to implement, a feature to start
from its code, a failing check, or tests to derive. It routes the change between the `spec-controller` and `code-controller` controllers,
runs the gate, carries each project criterion's verdict to `spec-controller`'s Write, has the Oracle review every feature the
change touched, and hands off to the entry point. It writes no statement and judges no criterion itself, and it never
writes its inputs: the statements `code-controller` induces reach the spec through `spec-controller`.

A hand edit of the code is the exception: one agent carries it by one page,
[references/hand-edit.md](references/hand-edit.md), and writes the statements, their tests, and the fixes itself. It
calls no controller, runs no gate, and records no verdict; another agent looks once at the edit and at what was
written for it (parent K38 and K39).

It is called by name only (`By name only`, `user-invocable: false`): the Council reaches it through `/cyber-sdd:sdd` (pnpm install: `pnpm-cyber-sdd-sdd`).

## Research

- Record: the design of this workflow in
  [ADR-0038](https://github.com/cyberuni/cyber-sdd/blob/main/docs/adr/0038-sdd-v2-absorbs-sdd-v1-by-porting-the-loop-and-gates.md),
  the research topic
  [project-spec-criteria](https://github.com/cyberuni/cyber-sdd/tree/main/.research/project-spec-criteria), the
  parent project spec's R222, R223, and R228 to R230, and the feature's spec in
  [packages/cyber-sdd/.agents/spec/implement](https://github.com/cyberuni/cyber-sdd/tree/main/packages/cyber-sdd/.agents/spec/implement).
- Prior art: the `sdd` plugin's `start-mission`, the first-generation conductor. It runs the same loop over a change
  request with a ledger and `.feature` suites; this skill ports the loop and the gates and drops both (ADR-0038).
- Name: the controller of the implementation set was `implement` until 9ea62b95, when it became `code` (both since renamed `implement-workflow` and `code-controller`). The workflow,
  `feature` and then `develop`, took the name `implement-workflow` with R223, and the Council's requests moved to the entry
  point, `sdd`.

## Declaration

`metadata.reads: "spec"` and `metadata.owns: "code agent"` in the front matter are this workflow's declaration; the
entry point finds it by `scripts/rules.mjs workflows` in the `sdd` skill (`src/workflows/lookup.spec.md`).
