<!-- ail 1.0 -->

# Archive

(approved) Merged branches move out of the way without being lost.
  <!-- ail -->

## What

Developers keep merged branches around, and the branch list grows until no one can find live work.

## Goals

- **G1** (approved) After a branch merges, the archive command moves it under `archive/`, where it can still be restored.
  <!-- ail -->

## Criteria

- **R1** (approved) when a branch is merged and its pull request is closed, `archive` returns its name as `archive/<name>`.
  <!-- ail sdd.from: G1 -->
- **R2** (approved) `archive` leaves out a merged branch whose pull request is still open.
  <!-- ail sdd.from: G1 -->
- **R3** (decided) `archive` must log each name it archives.
  <!-- ail sdd.from: G1; sdd.decided-by: Council 2026-11-29 -->
- **R4** (assumed) `archive` keeps the order of the branches it is given.
  <!-- ail sdd.from: G1 -->
