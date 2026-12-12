# Archive

Merged branches move out of the way without being lost. (approved)

## What

Developers keep merged branches around, and the branch list grows until no one can find live work.

## Goals

- G1 (approved): After a branch merges, the archive command moves it under `archive/`, where it can still be restored.

## Criteria

- R1 (approved, G1): when a branch is merged, `archive` returns its name as `archive/<name>`.
- R2 (approved, the Council 2026-11-30, G1): `archive` leaves out a merged branch whose pull request is still awaiting
  review.
