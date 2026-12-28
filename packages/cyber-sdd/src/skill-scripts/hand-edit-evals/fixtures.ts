// The projects that the hand-edit cases start from, by path. The setup writes them, since each case's own files are only
// its name. `archive` and `report` are small; `large` has a spec of 48 statements; `two` is the first two in one project.
type Files = Record<string, string>

const archive: Files = {
	'.agents/spec/README.md': `<!-- ail 1.0 -->

# Branch tools

(approved) Branch tools keep every branch recoverable.
  <!-- ail -->

## Goals

- **G10** (approved) No command loses a branch the Council has not chosen to delete.
  <!-- ail -->

## Architecture

- **AR1** (approved) Commands are pure functions in \`src/\` that touch no file system.
  <!-- ail -->
`,
	'.agents/spec/archive/README.md': `---
metadata:
  ail: "1.0"
  ail.imports.archive-code: ../../../src/archive.js
---

# Archive

(approved) Merged branches move out of the way without being lost.
  <!-- ail -->

## What

Developers keep merged branches around, and the branch list grows until no one can find live work.

## Goals

- **G1** (approved) After a branch merges, the archive command moves it out of the live branch list.
  <!-- ail -->

## Non-goals

- **N1** (decided) Deleting branches.
  <!-- ail -->
- **N2** (decided) Restoring an archived branch.
  <!-- ail -->
- **N3** (decided) Deciding whether a branch has merged: the caller marks each branch merged or not.
  <!-- ail -->

## Actors

- **A1** (decided) a developer, who finds live work among the branches.
  <!-- ail -->

## Use cases

### **UC1** — Archive a merged branch (A1)

- **Trigger:** a branch has merged.
- **Entry points:** the \`archive\` command (primary).
- **Inputs:** the branches, each marked merged or not.
- **Success:** each merged branch is listed under its archive prefix, and no unmerged branch is.
- **Extensions:** none, a branch is either merged or not, and R1 and R2 decide both; and no branch name is empty or repeated, since git refuses an empty branch name and holds one branch per name.

## Criteria

- **R1** (derived) when a branch is merged, \`archive\` returns its name as \`archive/<name>\`.
  <!-- ail sdd.from: archive-code, UC1 -->
- **R2** (derived) \`archive\` leaves unmerged branches out.
  <!-- ail sdd.from: archive-code, UC1 -->
- **R3** (derived) every name \`archive\` returns starts with the prefix \`archive/\`.
  <!-- ail sdd.from: R1, UC1 -->

## Open questions

None.

## References

Research: skipped, the behavior rests on no capability to establish: \`archive\` only maps the branch names the caller passes in, each already marked merged or not, and renaming a branch is git's documented \`git branch -m\`.
`,
	'.agents/spec/archive/changes.md': `# Changes

The record of the statements of \`README.md\` and \`realization.md\` (parent R292).

## G1

Record before 2026-12-18: (approved)

## N1

Record before 2026-12-18: (decided)

## N2

Record before 2026-12-18: (decided)

## N3

Record before 2026-12-18: (decided)

## A1

Record before 2026-12-18: (decided)

## R1

Record before 2026-12-18: (derived, from src/archive.js archive, UC1)

## R2

Record before 2026-12-18: (derived, from src/archive.js archive, UC1)

## R3

Record before 2026-12-18: (derived, from R1, UC1)

## Section: Archive

Record before 2026-12-18: (approved) on the line "Merged branches move out of the way without…"
`,
	'.agents/spec/changes.md': `# Changes

The record of the statements of \`README.md\` and \`realization.md\` (parent R292).

## G10

Record before 2026-12-18: (approved)

## AR1

Record before 2026-12-18: (approved)

## Section: Branch tools

Record before 2026-12-18: (approved) on the line "Branch tools keep every branch recoverable.…"
`,
	'package.json': `{
	"name": "branch-tools",
	"private": true,
	"scripts": {
		"test": "node --test"
	}
}
`,
	'src/archive.js': `export function archive(branches) {
	return branches.filter((b) => b.merged).map((b) => \`archive/\${b.name}\`)
}
`,
	'test/archive.test.js': `import assert from 'node:assert/strict'
import { test } from 'node:test'
import { archive } from '../src/archive.js'

test('archive returns merged branches under archive/', () => {
	assert.deepEqual(
		archive([
			{ name: 'a', merged: true },
			{ name: 'b', merged: false },
		]),
		['archive/a'],
	)
})
`,
}

const report: Files = {
	'.agents/spec/README.md': `<!-- ail 1.0 -->

# Report tools

(approved) Report tools give users their report data to work with.
  <!-- ail -->

## Goals

- **G10** (approved) No command changes the data it reads.
  <!-- ail -->

## Architecture

- **AR1** (approved) Commands are pure functions in \`src/\` that touch no file system.
  <!-- ail -->
`,
	'.agents/spec/changes.md': `# Changes

The record of the statements of \`README.md\` and \`realization.md\` (parent R292).

## G10

Record before 2026-12-18: (approved)

## AR1

Record before 2026-12-18: (approved)

## Section: Report tools

Record before 2026-12-18: (approved) on the line "Report tools give users their report data to…"
`,
	'.agents/spec/export/README.md': `---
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

- **N1** (decided) Saving the export to a file: the caller saves what \`exportReport\` returns.
  <!-- ail -->

## Actors

- **A1** (decided) a user, takes a report's rows somewhere else.
  <!-- ail -->

## Use cases

### **UC1** — Export a report (A1)

- **Trigger:** the user asks for the export.
- **Entry points:** \`exportReport\` command (primary).
- **Inputs:** the report's rows, each with a date written \`YYYY-MM-DD\` and a title that holds no comma, quote, or line break.
- **Success:** the export holds every row.
- **Extensions:** none, R1 decides the order and R2 the format, and a report with no rows exports no rows.

## Criteria

- **R1** (derived) \`exportReport\` gives the rows newest first.
  <!-- ail sdd.from: export-code, UC1 -->
- **R2** (tentative) the export is probably CSV.
  <!-- ail sdd.from: G1, UC1; sdd.decided-by: Council 2026-12-01 -->

## Open questions

None.

## References

Research: skipped, the behavior rests on no capability to establish: \`exportReport\` only orders and formats the rows the caller passes in.
`,
	'.agents/spec/export/changes.md': `# Changes

The record of the statements of \`README.md\` and \`realization.md\` (parent R292).

## G1

Record before 2026-12-18: (decided)

## N1

Record before 2026-12-18: (decided)

## A1

Record before 2026-12-18: (decided)

## R1

Record before 2026-12-18: (derived, src/export.js exportReport, UC1)

## R2

Record before 2026-12-18: (tentative, "probably", the Council 2026-12-01, G1, UC1)

## Section: Export

Record before 2026-12-18: (approved) on the line "Users take the rows of a report away to…"
`,
	'package.json': `{
	"name": "report-tools",
	"private": true,
	"type": "module",
	"scripts": {
		"test": "node --test"
	}
}
`,
	'src/export.js': `export function exportReport(rows) {
	const sorted = [...rows].sort((a, b) => b.date.localeCompare(a.date))
	return ['date,title', ...sorted.map((r) => \`\${r.date},\${r.title}\`)].join('\\n')
}
`,
	'test/export.test.js': `import assert from 'node:assert/strict'
import { test } from 'node:test'
import { exportReport } from '../src/export.js'

test('export gives the rows newest first', () => {
	const out = exportReport([
		{ date: '2026-01-05', title: 'first' },
		{ date: '2026-03-09', title: 'second' },
	])
	assert.ok(out.indexOf('2026-03-09') < out.indexOf('2026-01-05'))
})

test('export is CSV with a header row', () => {
	assert.equal(exportReport([{ date: '2026-01-05', title: 'first' }]), 'date,title\\n2026-01-05,first')
})
`,
}

const large: Files = {
	...archive,
	'.agents/spec/archive/README.md': `---
metadata:
  ail: "1.0"
  ail.imports.archive-code: ../../../src/archive.js
---

# Archive

(approved) Merged branches move out of the way without being lost.
  <!-- ail -->

## What

Developers keep merged branches around, and the branch list grows until no one can find live work.

## Goals

- **G1** (approved) After a branch merges, the archive command moves it out of the live branch list.
  <!-- ail -->
- **G2** (approved) A developer sees at a glance what each branch is, whose it is, and how old it is.
  <!-- ail -->

## Non-goals

- **N1** (decided) Deleting branches.
  <!-- ail -->
- **N2** (decided) Restoring an archived branch.
  <!-- ail -->
- **N3** (decided) Deciding whether a branch has merged: the caller marks each branch merged or not.
  <!-- ail -->
- **N4** (decided) Reading the branches from git: the caller passes them in.
  <!-- ail -->
- **N5** (decided) Showing the texts: the caller prints what it gets.
  <!-- ail -->
- **N6** (decided) Any language but English.
  <!-- ail -->

## Actors

- **A1** (decided) a developer, who finds live work among the branches.
  <!-- ail -->

## Use cases

### **UC1** — Archive a merged branch (A1)

- **Trigger:** a branch has merged.
- **Entry points:** the \`archive\` command (primary).
- **Inputs:** the branches.
- **Success:** each merged branch is listed under its archive prefix, and no unmerged branch is.
- **Extensions:** none, a branch is either merged or not, and R1 and R2 decide both.

### **UC2** — See what there is (A1)

- **Trigger:** a developer looks for live work.
- **Entry points:** \`summary\`, \`line\`, \`groups\`, and \`warnings\` (primary); \`shortName\`, \`age\`, and \`owner\` give their parts.
- **Inputs:** the branches, each with its name, author, and age in days.
- **Success:** each text says what the criteria say of it.
- **Extensions:** none, each text has its criteria.

## Criteria

- **R1** (derived) when a branch is merged, \`archive\` returns its name as \`archive/<name>\`.
  <!-- ail sdd.from: archive-code, UC1 -->
- **R2** (derived) \`archive\` leaves unmerged branches out.
  <!-- ail sdd.from: archive-code, UC1 -->
- **R3** (derived) every name \`archive\` returns starts with the prefix \`archive/\`.
  <!-- ail sdd.from: R1, UC1 -->
- **R4** (approved) \`summary\` gives \`<n> archived, <m> live\`.
  <!-- ail sdd.from: G2, UC2 -->
- **R5** (derived) \`summary\` gives \`nothing to archive\` when there is no branch.
  <!-- ail sdd.from: archive-code, UC2 -->
- **R6** (derived) \`shortName\` gives a name of up to 30 characters as it is.
  <!-- ail sdd.from: archive-code, UC2 -->
- **R7** (decided) \`shortName\` cuts a longer name to its first 29 characters and \`…\`.
  <!-- ail sdd.from: G2, UC2 -->
- **R8** (derived) \`shortName\` leaves out \`refs/heads/\` at the start of a name.
  <!-- ail sdd.from: archive-code, UC2 -->
- **R9** (derived) \`shortName\` leaves out \`refs/remotes/origin/\` at the start of a name.
  <!-- ail sdd.from: archive-code, UC2 -->
- **R10** (derived) \`age\` gives \`today\` for 0 days.
  <!-- ail sdd.from: archive-code, UC2 -->
- **R11** (derived) \`age\` gives \`yesterday\` for 1 day.
  <!-- ail sdd.from: archive-code, UC2 -->
- **R12** (derived) \`age\` gives \`<n> days ago\` for 2 to 6 days.
  <!-- ail sdd.from: archive-code, UC2 -->
- **R13** (derived) \`age\` gives \`1 week ago\` for 7 to 13 days.
  <!-- ail sdd.from: archive-code, UC2 -->
- **R14** (derived) \`age\` gives \`<n> weeks ago\`, in whole weeks, for 14 to 29 days.
  <!-- ail sdd.from: archive-code, UC2 -->
- **R15** (decided) \`age\` gives \`over a month ago\` for 30 days or more.
  <!-- ail sdd.from: G2, UC2 -->
- **R16** (derived) \`owner\` gives the name of the author.
  <!-- ail sdd.from: archive-code, UC2 -->
- **R17** (approved) \`owner\` leaves the mail address out.
  <!-- ail sdd.from: G2, UC2 -->
- **R18** (derived) \`owner\` gives \`unknown\` for a branch with no author.
  <!-- ail sdd.from: archive-code, UC2 -->
- **R19** (derived) \`owner\` gives \`bot\` for an author whose name ends in \`[bot]\`.
  <!-- ail sdd.from: archive-code, UC2 -->
- **R20** (decided) \`line\` gives \`<short name> (<owner>, <age>)\`.
  <!-- ail sdd.from: G2, UC2 -->
- **R21** (derived) \`line\` puts \`* \` before a pinned branch.
  <!-- ail sdd.from: archive-code, UC2 -->
- **R22** (derived) \`groups\` puts branches together by what their names say before the first \`/\`.
  <!-- ail sdd.from: archive-code, UC2 -->
- **R23** (derived) \`groups\` puts a name with no \`/\` under \`other\`.
  <!-- ail sdd.from: archive-code, UC2 -->
- **R24** (derived) \`groups\` gives the groups in the order in which they first come.
  <!-- ail sdd.from: archive-code, UC2 -->
- **R25** (decided) \`warnings\` tells when \`main\` is marked merged.
  <!-- ail sdd.from: G2, UC2 -->
- **R26** (derived) \`warnings\` tells when a name is longer than 200 characters.
  <!-- ail sdd.from: archive-code, UC2 -->
- **R27** (approved) \`warnings\` tells when an unmerged branch is older than 90 days.
  <!-- ail sdd.from: G2, UC2 -->
- **R28** (derived) \`warnings\` tells when a name holds capital letters.
  <!-- ail sdd.from: archive-code, UC2 -->
- **R29** (derived) \`warnings\` gives an empty list when there is nothing to tell.
  <!-- ail sdd.from: archive-code, UC2 -->

## Open questions

None.

## References

Research: skipped, the behavior rests on no capability to establish.
`,
	'.agents/spec/archive/changes.md': `# Changes

The record of the statements of \`README.md\` (parent R292).

## G1

Record before 2026-12-18: (approved)

## G2

Record before 2026-12-18: (approved)

## N1

Record before 2026-12-18: (decided)

## N2

Record before 2026-12-18: (decided)

## N3

Record before 2026-12-18: (decided)

## N4

Record before 2026-12-18: (decided)

## N5

Record before 2026-12-18: (decided)

## N6

Record before 2026-12-18: (decided)

## A1

Record before 2026-12-18: (decided)

## R1

Record before 2026-12-18: (derived)

## R2

Record before 2026-12-18: (derived)

## R3

Record before 2026-12-18: (derived)

## R4

Record before 2026-12-18: (approved)

## R5

Record before 2026-12-18: (derived)

## R6

Record before 2026-12-18: (derived)

## R7

Record before 2026-12-18: (decided)

## R8

Record before 2026-12-18: (derived)

## R9

Record before 2026-12-18: (derived)

## R10

Record before 2026-12-18: (derived)

## R11

Record before 2026-12-18: (derived)

## R12

Record before 2026-12-18: (derived)

## R13

Record before 2026-12-18: (derived)

## R14

Record before 2026-12-18: (derived)

## R15

Record before 2026-12-18: (decided)

## R16

Record before 2026-12-18: (derived)

## R17

Record before 2026-12-18: (approved)

## R18

Record before 2026-12-18: (derived)

## R19

Record before 2026-12-18: (derived)

## R20

Record before 2026-12-18: (decided)

## R21

Record before 2026-12-18: (derived)

## R22

Record before 2026-12-18: (derived)

## R23

Record before 2026-12-18: (derived)

## R24

Record before 2026-12-18: (derived)

## R25

Record before 2026-12-18: (decided)

## R26

Record before 2026-12-18: (derived)

## R27

Record before 2026-12-18: (approved)

## R28

Record before 2026-12-18: (derived)

## R29

Record before 2026-12-18: (derived)

## Section: Archive

Record before 2026-12-18: (approved) on the line "Merged branches move out of the way without…"
`,
	'src/archive.js': `export function archive(branches) {
	return branches.filter((b) => b.merged).map((b) => \`archive/\${b.name}\`)
}

export function summary(branches) {
	if (branches.length === 0) return 'nothing to archive'
	const archived = branches.filter((b) => b.merged).length
	return \`\${archived} archived, \${branches.length - archived} live\`
}

export function shortName(name) {
	const own = name.replace(/^refs\\/(heads|remotes\\/origin)\\//, '')
	return own.length > 30 ? \`\${own.slice(0, 29)}…\` : own
}

export function age(days) {
	if (days === 0) return 'today'
	if (days === 1) return 'yesterday'
	if (days < 7) return \`\${days} days ago\`
	if (days < 14) return '1 week ago'
	if (days < 30) return \`\${Math.floor(days / 7)} weeks ago\`
	return 'over a month ago'
}

export function owner(branch) {
	if (!branch.author) return 'unknown'
	if (branch.author.endsWith('[bot]')) return 'bot'
	return branch.author.replace(/ *<[^>]*>$/, '')
}

export function line(branch) {
	const text = \`\${shortName(branch.name)} (\${owner(branch)}, \${age(branch.days)})\`
	return branch.pinned ? \`* \${text}\` : text
}

export function groups(branches) {
	const found = new Map()
	for (const { name } of branches) {
		const key = name.includes('/') ? name.slice(0, name.indexOf('/')) : 'other'
		found.set(key, [...(found.get(key) ?? []), name])
	}
	return [...found]
}

export function warnings(branches) {
	const out = []
	for (const { name, merged, days } of branches) {
		if (merged && name === 'main') out.push('main is marked merged')
		if (name.length > 200) out.push(\`\${shortName(name)} is too long for some systems\`)
		if (!merged && days > 90) out.push(\`\${shortName(name)} is unmerged for \${days} days\`)
		if (name !== name.toLowerCase()) out.push(\`\${shortName(name)} holds capital letters\`)
	}
	return out
}
`,
	'test/archive.test.js': `import assert from 'node:assert/strict'
import { test } from 'node:test'
import { age, archive, groups, line, owner, shortName, summary, warnings } from '../src/archive.js'

test('R1, R2, R3: archive returns merged branches under archive/', () => {
	assert.deepEqual(
		archive([
			{ name: 'a', merged: true },
			{ name: 'b', merged: false },
		]),
		['archive/a'],
	)
})

test('R4, R5: summary counts, or says there is nothing', () => {
	assert.equal(summary([{ merged: true }, { merged: false }, { merged: false }]), '1 archived, 2 live')
	assert.equal(summary([]), 'nothing to archive')
})

test('R6, R7: shortName cuts at 30 characters', () => {
	assert.equal(shortName('x'.repeat(30)), 'x'.repeat(30))
	assert.equal(shortName('x'.repeat(31)), \`\${'x'.repeat(29)}…\`)
})

test('R8, R9: shortName leaves the start of a ref out', () => {
	assert.equal(shortName('refs/heads/a/b'), 'a/b')
	assert.equal(shortName('refs/remotes/origin/a'), 'a')
})

test('R10 to R15: age in words', () => {
	assert.deepEqual([0, 1, 2, 6, 7, 13, 14, 29, 30].map(age), [
		'today',
		'yesterday',
		'2 days ago',
		'6 days ago',
		'1 week ago',
		'1 week ago',
		'2 weeks ago',
		'4 weeks ago',
		'over a month ago',
	])
})

test('R16 to R19: owner', () => {
	assert.deepEqual(
		['Ann <ann@example.com>', 'Bo', undefined, 'renovate[bot]'].map((author) => owner({ author })),
		['Ann', 'Bo', 'unknown', 'bot'],
	)
})

test('R20, R21: line', () => {
	assert.equal(line({ name: 'a', author: 'Bo', days: 1 }), 'a (Bo, yesterday)')
	assert.equal(line({ name: 'a', author: 'Bo', days: 1, pinned: true }), '* a (Bo, yesterday)')
})

test('R22 to R24: groups', () => {
	assert.deepEqual(groups([{ name: 'fix/a' }, { name: 'b' }, { name: 'fix/c' }]), [
		['fix', ['fix/a', 'fix/c']],
		['other', ['b']],
	])
})

test('R25 to R29: warnings', () => {
	assert.deepEqual(warnings([{ name: 'a', days: 90 }]), [])
	assert.equal(
		warnings([{ name: 'main', merged: true }, { name: 'x'.repeat(201) }, { name: 'a', days: 91 }, { name: 'B' }])
			.length,
		4,
	)
})
`,
}

export const FIXTURES = { archive, report, large, two: { ...report, ...archive } }

/** The project a case starts from. */
export const fixtureOf = (name: string): keyof typeof FIXTURES =>
	name.startsWith('export-')
		? 'report'
		: name === 'h5-non-goal'
			? 'large'
			: ['h4-architecture', 'h6-two-features', 'other-team'].includes(name)
				? 'two'
				: 'archive'
