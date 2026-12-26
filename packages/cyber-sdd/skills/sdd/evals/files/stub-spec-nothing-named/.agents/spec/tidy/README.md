---
metadata:
  ail: "1.0"
  ail.imports.tidy-code: ../../../src/tidy.js
---

# Tidy

(approved) Merged branches move out of the way without being lost.
  <!-- ail -->

## What

Developers keep merged branches around, and the branch list grows until no one can find live work.

## Goals

- **G1** (approved) After a branch merges, the tidy command moves it out of the live branch list, where it can still be restored.
  <!-- ail -->

## Non-goals

- **N1** (decided) Deleting branches.
  <!-- ail -->

## Criteria

- **R1** (approved) when a branch is merged, `tidy` returns its name as `tidy/<name>`.
  <!-- ail sdd.from: G1 -->
- **R2** (derived) `tidy` leaves unmerged branches out.
  <!-- ail sdd.from: tidy-code -->
