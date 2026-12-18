<!-- ail 1.0 -->

# Archive

(approved) Merged branches move out of the way without being lost.
  <!-- ail -->

## What

Developers keep merged branches around, and the branch list grows until no one can find live work.

## Goals

- G1 (approved): After a branch merges, the archive command moves it out of the live branch list, where it can still be restored.
  <!-- ail id: G1 -->

## Non-goals

- N1 (directed): Deleting branches.
  <!-- ail id: N1 -->

## Criteria

- R1 (induced): when a branch is merged, `archive` returns its name as `old/<name>`.
  <!-- ail id: R1; sdd.from: src/archive.js -->
- R2 (induced): `archive` leaves unmerged branches out.
  <!-- ail id: R2; sdd.from: src/archive.js -->
- R4 (approved): `archive` names every moved branch with the prefix `archive/`, so `restore` can find it.
  <!-- ail id: R4; sdd.from: G1 -->
