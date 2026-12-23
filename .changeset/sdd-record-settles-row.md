---
"cyber-sdd-2": patch
---

`rules.mjs record code` now fills in what agents got wrong in a verdict row. A `--case` that names a test file gets the full title of the one test that cites the criterion, and is refused with the titles listed when none or several do. A `holds` of an unsettled criterion names that criterion as unsettled, and the result gives a `reply` line that says so. A criterion given with its spec's path, `src/archive.spec.md#E2`, is written as `E2` in every kind of verdict row, and rows already written with the path are read and replaced as the same criterion.
