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

- R1 (approved): when a branch is merged, `archive` returns its name as `archive/<name>`.
  <!-- ail id: R1; sdd.from: G1 -->
- R2 (induced): `archive` leaves unmerged branches out.
  <!-- ail id: R2; sdd.from: src/archive.js -->
- R3 (directed): a merged branch with an open pull request is not archived.
  <!-- ail id: R3; sdd.from: G1 -->
- R4 (directed): the archived names can be exported as one CSV line, for the weekly report.
  <!-- ail id: R4; sdd.from: G1 -->
- R5 (directed): archiving the same branch list twice gives the same names.
  <!-- ail id: R5; sdd.from: G1 -->
- R6 (tentative): archiving feels quick to the developer.
  <!-- ail id: R6 -->
