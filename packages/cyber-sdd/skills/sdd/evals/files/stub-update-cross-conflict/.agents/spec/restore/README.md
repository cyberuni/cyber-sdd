<!-- ail 1.0 -->

# Restore

(approved) A branch the archive moved can come back.
  <!-- ail -->

## What

A moved branch must be findable again.

## Goals

- G1 (approved): A restored branch returns under its original name.
  <!-- ail id: G1 -->

## Criteria

- R1 (approved): `restore` takes a name under `archive/` and returns the original name.
  <!-- ail id: R1; sdd.from: G1, archive R1 -->

## References

- [archive](../archive/README.md): R1 produces the names `restore` reads.
