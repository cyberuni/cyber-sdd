# ADR-0040: SDD v2 design-spec rationale moved out of the spec

## Status

Accepted

**SDD version:** v2 (`packages/cyber-sdd`, `sdd2`).

## Context

The root design spec of SDD v2, [the SDD design spec](../../packages/cyber-sdd/.agents/spec/README.md), held five
statements the Council directed that state a name, a reason, a definition, or a task for another repository, not an
outcome an actor checks: R204, R205, R206, R207, and R211. A cold spec judge, in its second round, found them to be rationale and
background with no use case behind them (its finding J9, against V8, C3, and C5). On 2026-12-13 the Council decided to
fix all of the judge's findings (Q7 O12). The statements are retired in the spec, their IDs not reused, and their
content is recorded here, unchanged in substance, so that the spec carries rationale only as a link, as
[ADR-0039](0039-sdd-v2-workflows-are-narrow.md) did for R222.

## Decision

- **D1** (was R204; the Council 2026-12-03, RUP). "Realization" cites the use-case realization of the Rational
  Unified Process, and the name stays. The document that defines a realization says once how it differs from RUP's:
  its grain is the design criterion, not the use case; it is partly checked by script; and the implementation's
  Architect writes it. It says too that a realization shows how parts carry out a criterion, not that the criterion is
  met. Each `realization.md` header says this. Evidence:
  [`.research/use-case-realization/conclusion.md`](../../.research/use-case-realization/conclusion.md).
- **D2** (was R205; the Council 2026-12-03, Q142). The functional spec stays as a rung. Its decision graph is what
  makes completeness decidable. The spec's R168 states what the functional spec holds.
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

## Consequences

- The design spec's criteria are outcomes only; a reader looking for why a name or a rung exists follows the link
  here.
- The decisions themselves are unchanged. Changing any of them is still the Council's call, recorded as a new ADR
  that supersedes the matching decision here.
