# Archive

Merged branches move out of the way without being lost. (approved)

## What

Developers keep merged branches around, and the branch list grows until no one can find live work.

## Goals

- G1 (approved, the Council 2026-11-30): After a branch merges and its pull request closes, the archive command moves
  it under `archive/`, where it can still be restored.

## Criteria

- R1 (approved, G1): when a branch is merged and its pull request is closed, `archive` returns its name as `archive/<name>`.
- R3 (induced from G1): `archive` moves a merged branch even while its pull request is still open.
- R4 (directed, "must", session 2026-11-29; G1): `archive` must move every merged branch, whatever the state of its
  pull request.
- R5 (assumed; G1): an archived branch keeps its last commit.
