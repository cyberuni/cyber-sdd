---
metadata:
  ail: "1.0"
  ail.implements.export: ../../.agents/spec/export/README.md
---

# Export: the export skill

(approved) Exports a report as CSV.
  <!-- ail -->

## Use cases

### UC1 — Export a report (the user)

- **Trigger:** the user asks to export a report.
- **Entry node:** `R`.
- **Entry points:** the `export` skill (primary).
- **Inputs:** the report.
- **Success:** a CSV file of the report.
- **Extensions:** none, an empty report still exports.

## Decision graph

```mermaid
flowchart TD
  R([A report])
  R -->|E1: it has rows| rows[A header line, then one line per row]
  R -->|E2: it has no rows| empty[The header line only, and the reply says the report was empty]
```

- E1 (approved) a report with rows exports a header line and one line per row.
  <!-- ail id: E1 -->
- E2 (approved) an empty report exports the header line only, and says so.
  <!-- ail id: E2; sdd.from: design R3 -->
