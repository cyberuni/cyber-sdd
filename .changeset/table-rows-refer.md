---
"cyber-sdd-2": minor
---

A table row refers to an item and never declares one (cyber-sdd#307), so a decision graph written as a table may show the IDs of its statements again without a duplicate-ID failure.

An item declared only by the first cell of a table row is no longer declared: write it as a list item, a heading, or a paragraph that opens with its bold ID. `check-spec` fails a decision-graph row that names an edge no statement declares, and `remove`, `renumber`, and `move-statement` take the row along with its statement.

`next-id` no longer counts an ID that only a table row holds, so it can offer that ID again.
