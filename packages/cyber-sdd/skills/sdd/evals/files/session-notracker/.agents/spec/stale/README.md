---
metadata:
  ail: "1.0"
  ail.imports.stale-code: ../../../src/stale.js
---

# Stale

(approved) Developers can find branches nobody works on.
  <!-- ail -->

## What

Dead branches hide the live ones.

## Goals

- **G1** (approved) `stale` lists the branches nobody has worked on for a while.
  <!-- ail -->

## Criteria

- **R1** (approved) `stale` returns the names of branches whose last commit is more than 90 days old.
  <!-- ail sdd.from: G1 -->
- **R2** (decided) the age is counted in whole days.
  <!-- ail -->
- **R3** (derived) `stale` takes a `days` limit that defaults to 90.
  <!-- ail sdd.from: stale-code -->

## Open questions

- **Q1** (decided) whole days or hours? Whole days.
  <!-- ail sdd.decided-by: Council 2026-11-20 -->
