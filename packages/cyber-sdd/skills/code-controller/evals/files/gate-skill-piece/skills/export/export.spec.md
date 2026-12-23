---
metadata:
  ail: "1.0"
  ail.implements.project-spec: ../../.agents/spec/export/README.md
  ail.imports.export: ./SKILL.md
---

# Export: the export skill

(approved) Writes a report as CSV.
  <!-- ail -->

- **A1** (induced) the user who wants a report as a file.
  <!-- ail sdd.from: export -->

## Use cases

### **UC1** (induced) — Export a report (A1)
<!-- ail sdd.from: export; sdd.serves: project-spec#R3 -->

- **Trigger:** the user asks for a report as CSV.
- **Entry node:** `R`.
- **Entry points:** the `export` skill, `SKILL.md` (primary).
- **Inputs:** the report, with its columns and rows.
- **Success:** the CSV holds a header line and one line per row.
- **Extensions:** none, a report has rows or has none.

## Decision graph

```mermaid
flowchart TD
  R([A report to export])
  R -->|E1: it has no rows| empty[The header line only, and the report is said to be empty]
```

- E1 (approved) when the report has no rows, the skill writes the header line only, and says the report was empty.
  <!-- ail id: E1; sdd.from: project-spec#R3 -->
