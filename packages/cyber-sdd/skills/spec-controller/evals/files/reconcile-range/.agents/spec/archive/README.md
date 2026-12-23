# Archive

(approved) Merged branches move out of the way without being lost.

## What

Developers keep merged branches around, and the branch list grows until no one can find live work.

## Goals

- G1 (approved, the Council 2026-11-30) After a branch merges, the archive command moves it under `archive/`, where it can still be restored.

## Actors

- A1 (directed) the developer, who runs the archive command.

## Use cases

### UC1 — Archive merged branches (A1)

- Trigger (directed) the developer runs the archive command.
- Entry points (directed) the `archive` command (primary).
- Inputs (assumed) the repository's branches.
- Success (approved) each merged branch is under `archive/`, and can still be restored.
- Extensions: none yet.

## Criteria

### UC1

- R1 (approved, G1) when a branch is merged, `archive` returns its name as `archive/<name>`.
- R2 (approved, G1) `archive` moves a branch, never copies it.
- R3 (induced from G1) `archive` moves a merged branch even while its pull request is still open.
- R4 (directed, "must", session 2026-11-29, G1) `archive` must move every merged branch, whatever the state of its
  pull request.
- R5 (assumed, G1) an archived branch keeps its last commit.

## Open questions

None yet.

## References

Research: skipped, a small command.
