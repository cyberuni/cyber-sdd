# ADR-0039: SDD v2 workflows are narrow, one hop each

## Status

Accepted

**SDD version:** v2 (`packages/cyber-sdd`, `sdd2`).

## Context

SDD v2 moves a change between sets, such as from the spec to the code, through workflows. A workflow
reads some sets and owns others. A change can cross several sets: a PRD feeds mockups, the mockups
feed the spec, and the spec feeds the code. One workflow could carry a change across the whole
chain, or each hop could be its own workflow.

The Council made this call on 2026-12-08 (Q204 O297, Q206 O300, Q207 O302). The project spec states
the outcome as R222 of [the SDD project spec](../../packages/cyber-sdd/.agents/spec/README.md). This
record holds the reasoning, which moved out of R222's design note so that the spec carries
rationale only as a link.

## Decision

Workflows are narrow: one workflow per directed edge between sets, one hop each, unless a policy
needs a chain. The Council chose this for simplicity.

## Consequences

- A change that crosses several sets runs as several workflows. Each one distills the change's
  intent, asks the Council, and routes on its own.
- That costs efficiency: one change may ask and route several times. The Council noted that
  multi-hop workflows, one policy over a chain of sets, should be considered in the future for
  efficiency. No decision about them is made here.
