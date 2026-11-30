# Archive

Merged branches move out of the way without being lost. (approved)

## What

Developers keep merged branches around, and the branch list grows until no one can find live work.

## Goals

- G1 (approved): After a branch merges, the archive command moves it out of the live branch list, where it can still be restored.

## Non-goals

- N1 (directed): Deleting branches.

## Criteria

- R1 (induced from src/archive.js archive): when a branch is merged, `archive` returns its name as `archive/<name>`, at most 20 names per call.
- R2 (induced from src/archive.js archive): `archive` leaves unmerged branches out.
