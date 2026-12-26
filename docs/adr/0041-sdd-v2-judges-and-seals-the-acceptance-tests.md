# ADR-0041: SDD v2 judges and seals the tests of project criteria, and v1 is not retired whole

## Status

Accepted. Supersedes the part of
[ADR-0038](0038-sdd-v2-absorbs-sdd-v1-by-porting-the-loop-and-gates.md) that says v1 is retired whole. The rest of
ADR-0038 stands.

**SDD version:** v2 (`packages/cyber-sdd`, `sdd2`).

## Context

ADR-0038 planned for v2 to absorb v1 and for v1 to be retired whole. On 2026-12-22 the Council set another direction:

> we intent to incorporate the strangth of v1 into v2, and also make v1 a different workflow into the Truss system,
> similar to Unclo Bob's swarmforge that support doing things in different ways

One strength of v1 is that the acceptance suite is fixed before the builder can bend it. In v2 one controller writes
both the tests and the code, so the builder's own reading of a criterion fixes what is checked. The design and the
decisions are in [cyber-sdd#348](https://github.com/cyberuni/cyber-sdd/issues/348).

## Decision

- v1 is not retired whole.
- Every change in v2 works like this: the builder completes the tests, writing code at the same time if it likes; a
  judge that wrote neither tests nor code checks them against the criteria; a script seals them, and a changed test is
  judged again.
- A TDD mode, asked for by the request or the `mode` setting, builds one criterion at a time, red, green, and refactor.
  A script runs the tests and commits each step, and the gate replays them. It changes how the builder works, not which
  workflow runs.
- Designs with a separate test author, a `{suite}` set, and a workflow of its own, and with modes a request picks
  between, were considered and dropped: what stops the builder is the cold judge and the seal, and neither needs them.

What becomes of v1's plugin, its name, and its specs stays open.

## Consequences

- A change that adds or changes a criterion or its test costs one more agent run, plus one per round of findings.
- The builder is kept from the judged tests by a script that compares them with a sealed commit, not by a permission the
  harness enforces. The script does not watch the test runner's configuration.
- The builder's own reading of a criterion still shapes the tests. The judge is what checks that reading.
