---
metadata:
  ail: "1.0"
  ail.imports.schedule-code: ../../../src/schedule.js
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
- **R6** (derived) `archive` runs once a day.
  <!-- ail sdd.from: schedule-code -->
- **R7** (assumed) `archive` runs on every push.
  <!-- ail sdd.from: G1 -->
