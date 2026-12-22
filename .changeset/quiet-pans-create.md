---
"cyber-sdd-2": minor
---

`rules.mjs create` now writes use cases. With `--prefix UC` under `## Use cases` it writes the heading, its annotation, and the field bullets, given by `--actor`, `--trigger`, `--entry-node`, `--entry-points`, `--inputs`, `--success`, and `--extensions`. An extension (`--prefix UC1`) goes under its use case's Extensions bullet, and a criterion of a use case goes into its `### UC<n>` group under `## Criteria`, which is made when missing.
