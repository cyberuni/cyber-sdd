---
metadata:
  ail: "1.0"
  ail.imports.export-code: ../../../src/export.js
---

# Export

(approved) Users take the rows of a report away to work with them.
  <!-- ail -->

## What

Users keep a report in the app and want to work with its rows somewhere else.

## Goals

- **G1** (decided) users can open the export in a spreadsheet.
  <!-- ail -->

## Non-goals

- **N1** (decided) Saving the export to a file: the caller saves what `exportReport` returns.
  <!-- ail -->

## Actors

- **A1** (decided) a user, takes a report's rows somewhere else.
  <!-- ail -->

## Use cases

### **UC1** — Export a report (A1)

- **Trigger:** the user asks for the export.
- **Entry points:** `exportReport` command (primary).
- **Inputs:** the report's rows, each with a date written `YYYY-MM-DD` and a title that holds no comma, quote, or line break.
- **Success:** the export holds every row.
- **Extensions:** none, R1 decides the order and R2 the format, and a report with no rows exports no rows.

## Criteria

- **R1** (derived) `exportReport` gives the rows newest first.
  <!-- ail sdd.from: export-code, UC1 -->
- **R2** (tentative) the export is probably CSV.
  <!-- ail sdd.from: G1, UC1; sdd.decided-by: Council 2026-12-01 -->

## Open questions

None.

## References

Research: skipped, the behavior rests on no capability to establish: `exportReport` only orders and formats the rows the caller passes in.
