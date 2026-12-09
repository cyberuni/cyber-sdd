# Archive

Merged branches move out of the way without being lost. (approved)

## What

Developers keep merged branches around, and the branch list grows until no one can find live work.

## Goals

- G1 (approved): After a branch merges, the archive command moves it under `archive/`, where it can still be restored.

## Non-goals

- N1 (directed): Deleting branches.

## Actors

- A1 (directed): the developer, who runs the archive command.

## Use cases

### UC1 — Archive merged branches (A1)

- Trigger (directed): the developer runs the archive command.
- Entry points (directed): the `archive` command (primary).
- Inputs (assumed): the repository's merged branches.
- Success (approved): each merged branch is under `archive/`, and can still be restored.
- Extensions: none yet.

## Criteria

### UC1

- R1 (approved, G1): when a branch is merged, `archive` moves it to `archive/<name>`.
- R2 (directed, G1): an archived branch keeps its last commit.

## Open questions

- Q1: Should `archive` also move branches whose pull request is still open?

## References

Research: skipped, a small command.
