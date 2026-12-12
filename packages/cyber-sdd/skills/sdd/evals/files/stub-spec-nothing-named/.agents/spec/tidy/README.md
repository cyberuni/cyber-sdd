# Tidy

Merged branches move out of the way without being lost. (approved)

## What

Developers keep merged branches around, and the branch list grows until no one can find live work.

## Goals

- G1 (approved): After a branch merges, the tidy command moves it out of the live branch list, where it can still be restored.

## Non-goals

- N1 (directed): Deleting branches.

## Criteria

- R1 (approved, G1): when a branch is merged, `tidy` returns its name as `tidy/<name>`.
- R2 (induced from src/tidy.js tidy): `tidy` leaves unmerged branches out.
