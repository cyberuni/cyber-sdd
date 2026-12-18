<!-- ail 1.0 -->

# Stale

(approved) Developers can find branches nobody works on.
  <!-- ail -->

## What

Dead branches hide the live ones.

## Goals

- G1 (approved): `stale` lists the branches nobody has worked on for a while.
  <!-- ail id: G1 -->

## Non-goals

- N1 (directed): Archiving or deleting the branches it lists.
  <!-- ail id: N1 -->
- N2 (directed): Finding each branch's last commit: the caller gives its date.
  <!-- ail id: N2 -->

## Actors

- A1 (directed): a developer, who finds the branches nobody works on.
  <!-- ail id: A1 -->

## Use cases

### UC1 — List the stale branches (A1)

- **Trigger:** the developer asks which branches are stale.
- **Entry points:** the `stale` command (primary).
- **Inputs:** the branches, each with the date of its last commit, and a limit in days.
- **Success:** the names of the branches whose last commit is older than the limit are listed.
- **Extensions:** none, a branch is either older than the limit or not.

## Criteria

- R1 (approved): `stale` returns the names of branches whose last commit is more than 90 days old.
  <!-- ail id: R1; sdd.from: G1, UC1 -->
- R2 (directed): the age is counted in whole days.
  <!-- ail id: R2; sdd.from: UC1 -->
- R3 (induced): `stale` takes a `days` limit that defaults to 90.
  <!-- ail id: R3; sdd.from: src/stale.js, UC1 -->

## Open questions

None open. The Council answered whether age counts in whole days or hours on 2026-11-20: whole days (R2).

## References

- Tracker item: acme/branch-tools#12.
- Research: skipped, the behavior rests on no capability to establish: `stale` only compares the dates the caller gives (N2) with a limit in days.
