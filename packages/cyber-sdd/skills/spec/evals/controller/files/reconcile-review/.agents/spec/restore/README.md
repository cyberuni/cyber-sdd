# Restore

A branch the archive feature moved can be checked out again. (approved)

## Goals

- G1 (approved): A developer gets back a branch that `archive` moved under `archive/`.

## Criteria

- R1 (approved, G1): `restore` returns a branch that `archive` moved under `archive/` to its own name.
- R2 (assumed; G1): `restore` reads the cache in src/restore.js before it reads the branch list.
