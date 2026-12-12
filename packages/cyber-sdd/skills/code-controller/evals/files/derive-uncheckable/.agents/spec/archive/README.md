# Archive

Merged branches move out of the way without being lost. (approved)

## What

Developers keep merged branches around, and the branch list grows until no one can find live work.

## Goals

- G1 (approved): After a branch merges, the archive command moves it out of the live branch list, where it can still be restored.

## Non-goals

- N1 (directed): Deleting branches.

## Criteria

- R1 (approved, G1): when a branch is merged, `archive` returns its name as `archive/<name>`.
- R2 (induced from src/archive.js archive): `archive` leaves unmerged branches out.
- R3 (directed, G1): a merged branch with an open pull request is not archived.
- R4 (directed, G1): the archived names can be exported as one CSV line, for the weekly report.
- R5 (directed, G1): archiving the same branch list twice gives the same names.
- R6 (tentative, "I think"): archiving feels quick to the developer.
