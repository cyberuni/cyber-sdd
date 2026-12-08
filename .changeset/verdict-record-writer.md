---
"cyber-sdd-2": patch
---

The skills no longer hand-write verdict rows: `rules.mjs record` of `spec` and `implement` writes a functional row, a design row, or the Oracle's thin mark row, fills the commit (HEAD), the date, and the hashes of its inputs, and replaces the criterion's row if it has one. The columns and what each holds are in the piece spec `src/verdicts/record.spec.md`, and the eval setups write their fixture records through the same writer.
