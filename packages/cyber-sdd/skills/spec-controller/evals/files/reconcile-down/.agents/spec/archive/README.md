<!-- ail 1.0 -->

# Archive

(approved) Merged branches move out of the way without being lost.
  <!-- ail -->

## What

Developers keep merged branches around, and the branch list grows until no one can find live work.

## Goals

- **G1** (approved) After a branch merges and its pull request closes, the archive command moves
  it under `archive/`, where it can still be restored.
  <!-- ail sdd.decided-by: Council 2026-11-30 -->

## Criteria

- **R1** (approved) when a branch is merged and its pull request is closed, `archive` returns its name as `archive/<name>`.
  <!-- ail sdd.from: G1 -->
- **R3** (derived) `archive` moves a merged branch even while its pull request is still open.
  <!-- ail sdd.from: G1 -->
- **R4** (decided) `archive` must move every merged branch, whatever the state of its
  pull request.
  <!-- ail sdd.from: G1; sdd.decided-by: Council 2026-11-29 -->
- **R5** (assumed) an archived branch keeps its last commit.
  <!-- ail sdd.from: G1 -->
