# Archive

Merged branches move out of the way without being lost. (approved)

## What

Developers keep merged branches around, and the branch list grows until no one can find live work.

## Goals

- G1 (approved): The archive command names each merged branch under one prefix that marks it archived, so a developer finds live work among the rest.

## Non-goals

- N1 (directed): Deleting branches.
- N2 (directed): Restoring an archived branch.
- N3 (directed): Deciding whether a branch has merged: the caller marks each branch merged or not.
- N4 (directed): Renaming branches in the repository: `archive` returns the names, and the caller applies them.

## Actors

- A1 (directed): a developer, who finds live work among the branches.

## Use cases

### UC1 — Archive a merged branch (A1)

- **Trigger:** a branch has merged.
- **Entry points:** the `archive` command (primary).
- **Inputs:** the branch names the caller passes, each marked merged or not.
- **Success:** `archive` returns the name of each merged branch under the prefix that marks it archived, and the name of no unmerged branch.
- **Extensions:** none, R1 and R2 decide every branch by its mark alone, whatever its name: an empty list returns no names, and a branch whose name already carries the prefix is returned under it again like any other.

## Criteria

- R1 (approved, G1, UC1): when a branch is merged, `archive` returns its name as `old/<name>`.
- R2 (induced, from src/archive.js archive, UC1): when a branch is not merged, `archive` returns no name for it.
- R3 (directed, the Council 2026-12-15, UC1): C4, V7: R1 names the prefix `old/`, because the Council chose the prefix developers look under for archived branches. The spec judge does not fail R1 under C4 or V7 for it.

## Open questions

None.

## References

Research: skipped, the behavior rests on no capability to establish: `archive` only maps the branch names the caller passes in, each already marked merged or not.
