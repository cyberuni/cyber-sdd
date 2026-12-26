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

- **R1** (approved) when a branch is merged, `archive` returns its name as `archive/<name>`.
  <!-- ail sdd.from: G1 -->
- **R2** (derived) `archive` leaves unmerged branches out.
  <!-- ail sdd.from: archive-code -->
- **R3** (decided) a merged branch with an open pull request is not archived.
  <!-- ail sdd.from: G1 -->
- **R4** (decided) the archived names can be exported as one CSV line, for the weekly report.
  <!-- ail sdd.from: G1 -->
- **R5** (decided) archiving the same branch list twice gives the same names.
  <!-- ail sdd.from: G1 -->
- **R6** (tentative) archiving feels quick to the developer.
  <!-- ail -->
