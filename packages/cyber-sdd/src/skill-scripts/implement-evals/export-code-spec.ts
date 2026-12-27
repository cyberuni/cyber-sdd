#!/usr/bin/env node
// Setup of the case update-export-code-spec: the export project with a code spec for src/export.js, holding a tentative
// statement about how the rows are ordered, committed. Then src/export.js is edited by hand to order them otherwise,
// with the same behavior, and committed, tagged `setup`.
import { writeFileSync } from 'node:fs'
import { exportCode } from './export-code.js'
import { replaceIn } from './replace-in.js'
import { git } from './setup.js'

writeFileSync(
	'src/export.spec.md',
	`---
tests:
  - ../test/export.test.js
metadata:
  ail: "1.0"
  ail.implements.export: ../.agents/spec/export/README.md
  ail.imports.export-code: ./export.js
---

# Export: the export function

(approved) Turns the rows of a report into the text \`exportReport\` returns.
  <!-- ail -->

## Use cases

### **UC1** — Export the rows (the export command)
<!-- ail sdd.from: export-code -->

(derived)

- **Trigger:** the command passes the report's rows to \`exportReport\`.
- **Entry node:** \`B\`.
- **Entry points:** \`exportReport\` in \`src/export.js\` (primary).
- **Inputs:** the rows, each with a date and a title.
- **Success:** the rows are returned as text, ordered.
- **Extensions:** none, every row is returned.

## Decision graph

\`\`\`mermaid
flowchart TD
  B([The rows of a report])
  B -->|E1: the export is asked for| a[They are returned newest first]
\`\`\`

- **E1** (derived) the rows are returned newest first.
  <!-- ail sdd.from: export#R1 -->

## Design

- **D1** (tentative) the rows are probably copied with spread syntax and then ordered in place with \`Array.prototype.sort\`.
  <!-- ail sdd.decided-by: Council 2026-12-01 -->
`,
)
writeFileSync(
	'src/export.changes.md',
	`# Changes

The record of the statements of \`export.spec.md\` (parent R292).

## E1

Record before 2026-12-18: (derived, export#R1)

## D1

Record before 2026-12-18: (tentative, "probably", the Council 2026-12-01)

## UC1

Record before 2026-12-18: (derived, export#R1)

## Section: Export: the export function

Record before 2026-12-18: (approved) on the line "Turns the rows of a report into the…"
`,
)
replaceIn('test/export.test.js', "test('export gives", "test('E1: export gives")
git('add', 'src', 'test')
git('commit', '-q', '-m', 'add the export code spec')
writeFileSync('src/export.js', exportCode.toSorted)
git('add', 'src/export.js')
git('commit', '-q', '-m', 'order the export rows with toSorted')
git('tag', 'setup')
