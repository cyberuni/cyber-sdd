<!-- ail 1.0 -->

# Archive

(approved) Merged branches move out of the way without being lost.
  <!-- ail -->

## What

Developers keep merged branches around, and the branch list grows until no one can find live work.

## Goals

- G1 (approved): After a branch merges, the archive command moves it under `archive/`, where it can still be restored.
  <!-- ail id: G1 -->

## Non-goals

- N1 (directed): Deleting branches.
  <!-- ail id: N1 -->

## Criteria

- R1 (approved): when a branch is merged, `archive` returns its name as `archive/<name>`.
  <!-- ail id: R1; sdd.from: G1 -->
- R2 (directed): `archive` must leave unmerged branches out.
  <!-- ail id: R2; sdd.from: Council 2026-11-29, G1 -->
- R3 (assumed): `archive` names each archived branch `archive/<name>-<merge date>`.
  <!-- ail id: R3; sdd.from: G1 -->
