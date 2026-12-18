<!-- ail 1.0 -->

# Restore

(approved) A branch the archive feature moved can be checked out again.
  <!-- ail -->

## Goals

- G1 (approved): A developer gets back a branch that `archive` moved under `archive/`.
  <!-- ail id: G1 -->

## Criteria

- R1 (approved): `restore` returns a branch that `archive` moved under `archive/` to its own name.
  <!-- ail id: R1; sdd.from: G1 -->
- R2 (assumed): `restore` lists the branches `archive` moved, newest first.
  <!-- ail id: R2; sdd.from: G1 -->
