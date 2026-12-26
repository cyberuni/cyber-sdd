// The code spec of the archive fixtures' src/archive.js. A code criterion is what a gate records a verdict row for, so a
// case that checks for rows needs one. Its test is the fixture's first, renamed to cite it.
import { writeFileSync } from 'node:fs'
import { replaceIn } from './replace-in.js'
import { git } from './setup.js'

/** Writes src/archive.spec.md and its record, cites E1 in the test's title, and commits the three. */
export function addArchiveCodeSpec(): void {
	writeFileSync(
		'src/archive.spec.md',
		`---
tests:
  - ../test/archive.test.js
metadata:
  ail: "1.0"
  ail.implements.archive: ../.agents/spec/archive/README.md
  ail.imports.archive-code: ./archive.js
---

# Archive: the archive function

(approved) Turns a list of branches into the archived names of the merged ones.
  <!-- ail -->

## Use cases

### **UC1** — Name the archived branches (the archive command)
<!-- ail sdd.from: archive-code -->

(derived)

- **Trigger:** the command passes the branches to \`archive\`.
- **Entry node:** \`B\`.
- **Entry points:** \`archive\` in \`src/archive.js\` (primary).
- **Inputs:** the branches, each marked merged or not.
- **Success:** the archived names of the merged branches are returned.
- **Extensions:** none, a branch is either merged or not.

## Decision graph

\`\`\`mermaid
flowchart TD
  B([The branches])
  B -->|E1: a branch is merged| a[Its archived name is returned]
\`\`\`

- **E1** (derived) a merged branch is returned under \`archive/\`.
  <!-- ail sdd.from: archive#R1 -->
`,
	)
	writeFileSync(
		'src/archive.changes.md',
		`# Changes

The record of the statements of \`archive.spec.md\` (parent R292).

## E1

Record before 2026-12-18: (derived, archive#R1)

## UC1

Record before 2026-12-18: (derived, archive#R1)

## Section: Archive: the archive function

Record before 2026-12-18: (approved) on the line "Turns a list of branches into the archived names…"
`,
	)
	replaceIn('test/archive.test.js', "test('archive returns merged", "test('E1: archive returns merged")
	git('add', 'src/archive.spec.md', 'src/archive.changes.md', 'test/archive.test.js')
	git('commit', '-q', '-m', 'add the archive code spec')
}
