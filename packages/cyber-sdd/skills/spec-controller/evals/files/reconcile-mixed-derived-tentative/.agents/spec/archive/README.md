---
metadata:
  ail: "1.0"
  ail.imports.hook-code: ../../../src/hook.js
---

# Archive

(approved) Merged branches move out of the way without being lost.
  <!-- ail -->

## What

Developers keep merged branches around, and the branch list grows until no one can find live work.

## Goals

- **G1** (approved) After a branch merges, the archive command moves it under `archive/`, where it can still be restored.
  <!-- ail -->

## Criteria

- **R1** (approved) when a branch is merged, `archive` returns its name as `archive/<name>`.
  <!-- ail sdd.from: G1 -->
- **R6** (tentative) `archive` runs once a day.
  <!-- ail sdd.from: G1; sdd.decided-by: Council 2026-11-20 -->
- **R7** (derived) `archive` runs on every push.
  <!-- ail sdd.from: hook-code -->
