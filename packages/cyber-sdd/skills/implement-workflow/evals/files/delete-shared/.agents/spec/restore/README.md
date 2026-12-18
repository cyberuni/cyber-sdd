<!-- ail 1.0 -->

# Restore

(approved) A merged branch can be checked out again by its name.
  <!-- ail -->

## What

Developers sometimes need a merged branch back to look at its last state.

## Goals

- G1 (approved): A restored branch is a branch that was merged.
  <!-- ail id: G1 -->

## Criteria

- R1 (approved): `restore` returns the name of a merged branch and throws for an unmerged one.
  <!-- ail id: R1; sdd.from: G1 -->
