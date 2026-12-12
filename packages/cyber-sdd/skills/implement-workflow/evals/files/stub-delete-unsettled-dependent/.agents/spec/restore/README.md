# Restore

A moved branch can come back. (approved)

## What

A branch that left the live list must be able to return.

## Goals

- G1 (approved): A restored branch is a branch that was merged.

## Criteria

- R1 (approved, G1): `restore` returns the name of a merged branch and throws for an unmerged one.
- R2 (assumed): `restore` reuses `isMerged` from `src/branches.js`, the merged-branch check shared across commands.
