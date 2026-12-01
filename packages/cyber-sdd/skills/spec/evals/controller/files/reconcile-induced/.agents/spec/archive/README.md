# Archive

Merged branches move out of the way without being lost. (approved)

## What

Developers keep merged branches around, and the branch list grows until no one can find live work.

## Goals

- G1 (approved): After a branch merges, the archive command moves it under `archive/`, where it can still be restored.

## Criteria

- R1 (approved, G1): when a branch is merged, `archive` returns its name as `archive/<name>`.
- R6 (induced from src/archive.js trigger, 2026-11-20; G1): `archive` runs once a day.
- R7 (induced from src/archive.js trigger, 2026-11-28; G1): `archive` runs on every push.
