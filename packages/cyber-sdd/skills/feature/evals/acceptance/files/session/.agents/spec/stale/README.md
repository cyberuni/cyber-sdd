# Stale

Developers can find branches nobody works on. (approved)

## What

Dead branches hide the live ones.

## Goals

- G1 (approved): `stale` lists the branches nobody has worked on for a while.

## Criteria

- R1 (approved, G1): `stale` returns the names of branches whose last commit is more than 90 days old.
- R2 (directed, "whole days"): the age is counted in whole days.
- R3 (induced from src/stale.js stale): `stale` takes a `days` limit that defaults to 90.

## Open questions

- Q1 (answered by the Council, 2026-11-20): whole days or hours? Whole days.

## References

- Tracker item: acme/branch-tools#12.
