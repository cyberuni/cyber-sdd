# Restore

A merged branch can be checked out again by its name. (approved)

## What

Developers sometimes need a merged branch back to look at its last state.

## Goals

- G1 (approved): A restored branch is a branch that was merged.

## Criteria

- R1 (approved, G1): `restore` returns the name of a merged branch and throws for an unmerged one.
