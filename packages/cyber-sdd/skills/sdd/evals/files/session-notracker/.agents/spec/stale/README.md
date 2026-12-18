<!-- ail 1.0 -->

# Stale

(approved) Developers can find branches nobody works on.
  <!-- ail -->

## What

Dead branches hide the live ones.

## Goals

- G1 (approved): `stale` lists the branches nobody has worked on for a while.
  <!-- ail id: G1 -->

## Criteria

- R1 (approved): `stale` returns the names of branches whose last commit is more than 90 days old.
  <!-- ail id: R1; sdd.from: G1 -->
- R2 (directed): the age is counted in whole days.
  <!-- ail id: R2 -->
- R3 (induced): `stale` takes a `days` limit that defaults to 90.
  <!-- ail id: R3; sdd.from: src/stale.js -->

## Open questions

- Q1 (directed): whole days or hours? Whole days.
  <!-- ail id: Q1; sdd.from: Council 2026-11-20 -->
