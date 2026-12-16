# Stale

Developers can find branches nobody works on. (approved)

## What

Dead branches hide the live ones.

## Goals

- G1 (approved): `stale` lists the branches nobody has worked on for a while.

## Non-goals

- N1 (directed): Archiving or deleting the branches it lists.
- N2 (directed): Finding each branch's last commit: the caller gives its date.

## Actors

- A1 (directed): a developer, who finds the branches nobody works on.

## Use cases

### UC1 — List the stale branches (A1)

- **Trigger:** the developer asks which branches are stale.
- **Entry points:** the `stale` command (primary).
- **Inputs:** the branches, each with the date of its last commit, and a limit in days.
- **Success:** the names of the branches whose last commit is older than the limit are listed.
- **Extensions:** none, a branch is either older than the limit or not.

## Criteria

- R1 (approved, G1, UC1): `stale` returns the names of branches whose last commit is more than 90 days old.
- R2 (directed, "whole days", UC1): the age is counted in whole days.
- R3 (induced, from src/stale.js stale, UC1): `stale` takes a `days` limit that defaults to 90.

## Open questions

None open. The Council answered whether age counts in whole days or hours on 2026-11-20: whole days (R2).

## References

- Tracker item: acme/branch-tools#12.
- Research: skipped, the behavior rests on no capability to establish: `stale` only compares the dates the caller gives (N2) with a limit in days.
