<!-- ail 1.0 -->

# Restore

(approved) A moved branch can come back.
  <!-- ail -->

## What

A branch that left the live list must be able to return.

## Goals

- G1 (approved): A restored branch is a branch that was merged.
  <!-- ail id: G1 -->

## Criteria

- R1 (approved): `restore` returns the name of a merged branch and throws for an unmerged one.
  <!-- ail id: R1; sdd.from: G1 -->
- R2 (assumed): `restore` reuses `isMerged` from `src/branches.js`, the merged-branch check shared across commands.
  <!-- ail id: R2 -->
