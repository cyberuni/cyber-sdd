---
"cyber-sdd-2": minor
---

`rules.mjs create` now writes use cases. With `--prefix UC` under `## Use cases` it writes the heading, its annotation, and the field bullets, given by `--actor`, `--trigger`, `--entry-node`, `--entry-points`, `--inputs`, `--success`, and `--extensions`. An extension (`--prefix UC1`) goes under its use case's Extensions bullet, and a criterion of a use case goes into its `### UC<n>` group under `## Criteria`, which is made when missing.

`create-spec` now writes a spec that `create` can fill: a project spec gets the sections `validate` requires, each holding `None yet.` until something is written in it, and the record entry of its outcome sentence in `changes.md`; a code spec gets `## Use cases` and an empty `## Decision graph`.
