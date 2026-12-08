---
"cyber-sdd-2": minor
---

Only the `feature` workflow takes input from the Council: `spec` and `implement` are now name-only controllers (description `By name only`, `user-invocable: false`) and leave the command list, with no mode that acts as the workflow. What `/spec` and `/implement` did alone moves to two new `feature` verbs: `/feature spec` (write, revise, backfill, review, split, or preview a design spec, derive tests) and `/feature implement` (implement criteria, start a feature from existing code, fix a failing check), which call the controllers by name.
