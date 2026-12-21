# ADR-0040: SDD v2 project-spec rationale moved out of the spec

## Status

Accepted

**SDD version:** v2 (`packages/cyber-sdd`, `sdd2`).

## Context

The root project spec of SDD v2, [the SDD project spec](../../packages/cyber-sdd/.agents/spec/README.md), held five
statements the Council directed that state a name, a reason, a definition, or a task for another repository, not an
outcome an actor checks: R204, R205, R206, R207, and R211. A cold spec judge, in its second round, found them to be rationale and
background with no use case behind them (its finding J9, against V8, C3, and C5). On 2026-12-13 the Council decided to
fix all of the judge's findings (Q7 O12). The statements are retired in the spec, their IDs not reused, and their
content is recorded here, unchanged in substance, so that the spec carries rationale only as a link, as
[ADR-0039](0039-sdd-v2-workflows-are-narrow.md) did for R222.

A further pass on the same decision moved more of the same kind out: the naming rule and its history (R219, now
retired, and part of R223), a reason (part of R220), and plans for later (parts of R222, R240, and R242). Those
statements keep their outcome in the spec; D6 to D11 hold what moved.

A third round of the cold spec judge found more reasons stated inside criteria (its finding J20, against V8). On
2026-12-13 the Council decided to fix all of that round's findings (Q10 O18). R213, R225, R226, and R245 keep their
outcome in the spec; D12 to D15 hold the reasons that moved.

## Decision

- **D1** (was R204; the Council 2026-12-03, RUP). "Realization" cites the use-case realization of the Rational
  Unified Process, and the name stays. The document that defines a realization says once how it differs from RUP's:
  its grain is the design criterion, not the use case; it is partly checked by script; and the implementation's
  Architect writes it. It says too that a realization shows how parts carry out a criterion, not that the criterion is
  met. Each `realization.md` header says this. Evidence:
  [`.research/use-case-realization/conclusion.md`](../../.research/use-case-realization/conclusion.md).
- **D2** (was R205; the Council 2026-12-03, Q142). The implementation spec stays as a rung. Its decision graph is what
  makes completeness decidable. The spec's R168 states what the implementation spec holds.
- **D3** (was R206; the Council 2026-12-03, Q145 O147). Pieces such as `component-b` and `logic-c` are parts of one
  implementation set. A cyber-truss Connection is set-level (`{spec}` to `{code, test, stories}` in the
  "Storybook-assisted Implement Workflow"; `{spec, suite}` is SDD v1), and does not route `feature-a` to pieces, so
  routing at the piece level is still needed. The spec's R192 states that routing.
- **D4** (was R207; the Council 2026-12-03, Q147 O153). The Motive Model moves from cyberplace to civitas.
  Cyberplace's agent-configuration pages move to their owner too. This is work in other repositories; civitas's
  [cross-package decisions](https://cyber-uni.github.io/decisions/) are its home.
- **D5** (was R211; the Council 2026-12-04, Q158 O177 amended; answers Q144 with
  [cyber-truss#101](https://github.com/cyberuni/cyber-truss/issues/101)). Workflow and controller get no collective
  name, and a connection is a relation that must hold, never a place an actor sits. Where an actor works is not part
  of its definition: the Oracle, the Architect, the Strategist, and others such as a Designer or a Doc Writer may each
  act in a workflow or in a controller. A statement names the place where it matters, as in "the Architect, in the
  `code-controller` controller".

- **D6** (was R219; the Council 2026-12-08, Q181 O219, Q182 O223). A controller is named with a noun for the set
  it holds, and a workflow with a verb for its act. The controllers are `spec`, for the spec set, and `code`, for the
  implementation set, which was `implement`; the workflow verb that routed to `code` was `code`, so `/develop
  implement` became `/develop code`, a verb sentence R227 later superseded. The rule's home is
  [`skills/skills.spec.md`](../../packages/cyber-sdd/skills/skills.spec.md) R5.
- **D7** (from R223; the Council 2026-12-08, Q204 O297). The workflow `implement-workflow` was `develop`, and the
  name `implement` was the controller's until it became `code` (9ea62b95). Reusing the name confuses no reader,
  because the history is recorded with the skills' names (`skills/skills.spec.md` R8) and verify flags a workflow
  called with a controller's call shape.
- **D8** (from R220; the Council 2026-12-08, Q197 O260, Q198). Why the unit a person installs is the domain, not the
  actor: with AI, each person works outside their own expertise.
- **D9** (from R240; the Council 2026-12-09, Q237, Q239 O378). `sdd.builder.agent.skill` was named
  `sdd.skill-method`. ACED may later become `{agent}`'s controller; nothing is decided about that here.
- **D10** (from R242; the Council 2026-12-09, Q234 O367, Q238, Q241 O382). `{docs}` is to be owned by a Docs update
  workflow once it is built ([cyber-sdd#246](https://github.com/cyberuni/cyber-sdd/issues/246)), and
  `sdd.builder.docs`, whose default is `unional-skills:technical-writer`, ships with that workflow.
- **D11** (from R222; the Council 2026-12-08). The three workflows besides `implement-workflow` keep their
  descriptive labels (Spec from PRD, Spec from Mockups, Mockups from PRD) until each is built.
- **D12** (from R213; the Council 2026-12-04, O181). Why `implement-workflow`'s evals replace the controllers with
  stubs: they test the call shapes and the handling of the replies without running the controllers again, which cuts
  tokens.
- **D13** (from R226; the Council 2026-12-08, Q205 O299, Q210 O304). Why a tracker comment is approved once at the
  start of a run, not at each comment: a tracker comment notifies people and cannot be unread.
- **D14** (from R245; the Council 2026-12-13, plan P1). Why a repository that overrides a lens reference overrides
  its build half and its grade half together: so the producer and the judge cannot drift apart.
- **D15** (from R225; the Council 2026-12-08, Q208, F98). Whether a workflow owns a set is a choice about how much
  autonomy agents have there.

## Consequences

- The project spec's criteria are outcomes only; a reader looking for why a name or a rung exists follows the link
  here.
- The decisions themselves are unchanged. Changing any of them is still the Council's call, recorded as a new ADR
  that supersedes the matching decision here.
