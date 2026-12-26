<!-- ail 1.0 -->

# Archive

(approved) Merged branches move out of the way without being lost.
  <!-- ail -->

## What

Developers keep merged branches around, and the branch list grows until no one can find live work.

## Goals

- **G1** (approved) After a branch merges, the archive command moves it under `archive/`, where it can still be restored.
  <!-- ail -->

## Non-goals

- **N1** (decided) Deleting branches.
  <!-- ail -->

## Criteria

- **R1** (approved) when a branch is merged, `archive` returns its name as `archive/<name>`.
  <!-- ail sdd.from: G1 -->
- **R2** (decided) `archive` must leave unmerged branches out.
  <!-- ail sdd.from: G1; sdd.decided-by: Council 2026-11-29 -->
- **R3** (assumed) `archive` names each archived branch `archive/<name>-<merge date>`.
  <!-- ail sdd.from: G1 -->
