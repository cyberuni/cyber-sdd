# SDD v1 to v2 migration

## Question

How a repository that already has an SDD v1 spec corpus moves onto SDD v2. The command is settled: `/migrate-sdd` (S1 in the log).

## Scope

In scope:

- A consumer repository's v1 corpus (`.agents/specs/<project>/`) becoming v2 design specs and functional specs.
- Where the command lives: an argument of `/sdd:sdd`, a sibling of `/init-sdd`, or a mode of init.
- What content is kept, what is rewritten, and what is left in git history.

Out of scope:

- Porting v1's loop, gates, and engines into the v2 plugin. That is [ADR-0038](../../docs/adr/0038-sdd-v2-absorbs-sdd-v1-by-porting-the-loop-and-gates.md).
- The mission graph and dispatch. Those belong to cyberfleet.
- Naming the two rungs. That is [ADR-0037](../../docs/adr/0037-sdd-v2-keeps-design-spec-and-functional-spec.md).

## Related

- `next-spec-architecture` — decided v1 node placement and kept the frozen `.feature`. v2 then dropped that suite ([ADR-0038](../../docs/adr/0038-sdd-v2-absorbs-sdd-v1-by-porting-the-loop-and-gates.md)). This topic consumes that outcome; it does not reopen it.
- `design-spec-criteria` — the placement test that says which v1 sentences stay in the design spec.

## Participants

- Council and the agent, in this session, designing the migration before any skill is written.
