<!-- ail 1.0 -->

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
- **R2** (directed) the age is counted in whole days.
  <!-- ail -->
- **R3** (induced) `stale` takes a `days` limit that defaults to 90.
  <!-- ail sdd.from: src/stale.js -->

## Open questions

- **Q1** (directed) whole days or hours? Whole days.
  <!-- ail sdd.from: Council 2026-11-20 -->
