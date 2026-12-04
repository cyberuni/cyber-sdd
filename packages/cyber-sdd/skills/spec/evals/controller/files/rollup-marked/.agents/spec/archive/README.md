# Archive

Merged branches move out of the way without being lost. (approved)

## What

Developers keep merged branches around, and the branch list grows until no one can find live work.

## Goals

- G1 (approved): After a branch merges, the archive command moves it under `archive/`, where it can still be restored.

## Criteria

- R1 (approved, G1): when a branch is merged and its pull request is closed, `archive` returns its name as `archive/<name>`.
- R2 (approved, G1): `archive` leaves out a merged branch whose pull request is still open.
- R3 (directed, "must", session 2026-11-29; G1): `archive` must log each name it archives.
- R4 (assumed; G1): `archive` keeps the order of the branches it is given.
