# feature

Carries a change to a feature, from the Council's stated intent or from an edit to its spec or its code, to a spec and
an implementation that agree, asking the Council only about conflicts with what it settled. The Council gets back the
purpose, the goals, and what the result does, to judge without reading the middle. It writes no statement and judges no criterion itself: it calls the `spec` and `implement` controllers by name, and also carries the Council's requests to write or review a design spec or to implement criteria through them.

## Research

- Record: the design of this workflow in
  [ADR-0038](https://github.com/cyberuni/cyber-sdd/blob/main/docs/adr/0038-sdd-v2-absorbs-sdd-v1-by-porting-the-loop-and-gates.md),
  the research topic
  [design-spec-criteria](https://github.com/cyberuni/cyber-sdd/tree/main/.research/design-spec-criteria), and the
  feature's design spec in
  [packages/cyber-sdd/.agents/spec/feature](https://github.com/cyberuni/cyber-sdd/tree/main/packages/cyber-sdd/.agents/spec/feature).
- Prior art: the `sdd` plugin's `start-mission`, the first-generation conductor. It runs the same loop over a change
  request with a ledger and `.feature` suites; this skill ports the loop and the gates and drops both (ADR-0038).
  The `spec` skill of this plugin writes and judges a design spec; this skill uses it to place and roll up statements.
- Change to the Intent: it adds the statement states and the leash on settled statements, which neither prior skill
  has.

## Commands

- `create <intent>`: a new feature.
- `update <feature> [change]`: a feature changed by an edit to its statements or its code.
- `deprecate <feature> [replaced by <feature>]`: a feature marked as going.
- `delete <feature>` (alias `remove`): a feature gone, with its spec, implementation, and tests.
- `spec [what to do] [feature or source]`: a design spec written, revised, backfilled, reviewed, split, or previewed, or tests derived from it, by `spec`.
- `implement [criteria | feature | failing check]`: criteria implemented, a feature started from its code, or a failing check fixed, by `implement`.
- `save [feature]` and `resume [feature]`: the work on a feature saved through `repobuddy:checkpoint`, and continued
  from its next step.
