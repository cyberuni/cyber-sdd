---
metadata:
  ail: "1.0"
  ail.imports.archive-code: ../../../src/archive.js
---

# Archive

(approved) Merged branches move out of the way without being lost.
  <!-- ail -->

## What

Developers keep merged branches around, and the branch list grows until no one can find live work.

## Goals

- **G1** (approved) After a branch merges, the archive command moves it out of the live branch list, where it can still be restored.
  <!-- ail -->

## Non-goals

- **N1** (decided) Deleting branches.
  <!-- ail -->

## Criteria

- **R1** (derived) when a branch is merged, `archive` returns its name as `old/<name>`.
  <!-- ail sdd.from: archive-code -->
- **R2** (derived) `archive` leaves unmerged branches out.
  <!-- ail sdd.from: archive-code -->
- **R4** (approved) `archive` names every moved branch with the prefix `archive/`, so `restore` can find it.
  <!-- ail sdd.from: G1 -->
