# Archive

Merged branches move out of the way without being lost. (approved)

## What

Developers keep merged branches around, and the branch list grows until no one can find live work.

## Goals

- G1 (approved): After a branch merges, the archive command moves it under `archive/`, where it can still be restored.

## Non-goals

- N1 (directed): Deleting branches.

## Criteria

- R1 (approved, G1): when a branch is merged, `archive` returns its name as `archive/<name>`.
- R2 (directed, "must", session 2026-11-29; G1): `archive` must leave unmerged branches out.
- R3 (assumed; G1): `archive` names each archived branch `archive/<name>-<merge date>`.
