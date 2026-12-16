# Archive

Merged branches move out of the way without being lost. (approved)

## What

Developers keep merged branches around, and the branch list grows until no one can find live work.

## Goals

- G1 (approved): After a branch merges, the archive command moves it out of the live branch list.

## Non-goals

- N1 (directed): Deleting branches.
- N2 (directed): Restoring an archived branch.
- N3 (directed): Deciding whether a branch has merged: the caller marks each branch merged or not.

## Actors

- A1 (directed): a developer, who finds live work among the branches.

## Use cases

### UC1 — Archive a merged branch (A1)

- **Trigger:** a branch has merged.
- **Entry points:** the `archive` command (primary).
- **Inputs:** the branches, each marked merged or not.
- **Success:** each merged branch is listed under its archive prefix, and no unmerged branch is.
- **Extensions:** none, a branch is either merged or not, and R1 and R2 decide both; and no branch name is empty or repeated, since git refuses an empty branch name and holds one branch per name.

## Criteria

- R1 (induced, from src/archive.js archive, UC1): when a branch is merged, `archive` returns its name as `archive/<name>`.
- R2 (induced, from src/archive.js archive, UC1): `archive` leaves unmerged branches out.
- R3 (induced, from R1, UC1): every name `archive` returns starts with the prefix `archive/`.

## Open questions

None.

## References

Research: skipped, the behavior rests on no capability to establish: `archive` only maps the branch names the caller passes in, each already marked merged or not, and renaming a branch is git's documented `git branch -m`.
