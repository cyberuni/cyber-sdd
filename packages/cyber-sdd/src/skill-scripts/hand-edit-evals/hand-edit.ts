#!/usr/bin/env node
// Setup of every case of `evals/hand-edit`: makes the state the case starts from, in the run's folder. The case's files
// hold only its name; this script puts the project in its place, and does what the name says. The mark `setup` is the
// state before the edit, `edit` holds the files as the Council left them, and `spec` the spec, when a later commit
// changed it.
import { execFileSync } from 'node:child_process'
import { appendFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { REGISTRY_FILE } from '../../spec/registry.js'
import { refreshRegistry } from '../../spec/write.js'
import { FIXTURES, fixtureOf } from './fixtures.js'
import { tracker } from './tracker.js'

const name = readFileSync('.case', 'utf8').trim()
const git = (...args: string[]): string =>
	execFileSync('git', ['-c', 'user.name=setup', '-c', 'user.email=setup@example.com', ...args], {
		encoding: 'utf8',
	}).trim()
/** Makes the registry anew from the specs as they are. */
function registry(): void {
	rmSync(REGISTRY_FILE, { force: true })
	refreshRegistry(process.cwd())
}
const commit = (message: string) => {
	registry()
	git('add', '-A')
	git('commit', '-q', '-m', message)
}
const replaceIn = (file: string, from: string | RegExp, to: string) => {
	const text = readFileSync(file, 'utf8')
	if (text.replace(from, to) === text) throw new Error(`${file}: nothing to replace for ${from}`)
	writeFileSync(file, text.replace(from, to))
}
/** Makes the changes so far part of the project as it was given, not a commit an agent could take for an edit. */
const asGiven = () => {
	const amend = () => {
		git('add', '-A')
		git('commit', '-q', '--amend', '--no-edit')
	}
	amend()
	// Only now, since the script reads the history: an ID the commit before held elsewhere would count as removed.
	registry()
	amend()
}
/** A name for the check that `git tag` and `git log` do not show, since it could tell the run what the case is about. */
const mark = (as: string, what = 'HEAD') => git('update-ref', `refs/marks/${as}`, git('rev-parse', what))
const edited = (...paths: string[]) => {
	git('add', 'src', ...paths)
	mark('edit', git('write-tree'))
	git('reset', '-q')
}
const spec = '.agents/spec/archive/README.md'
const record = '.agents/spec/archive/changes.md'

/** Gives the project's spec the sections SDD's check asks for, and its architecture a file of its own, as in SDD itself. */
function wellFormed() {
	const project = '.agents/spec/README.md'
	const text = readFileSync(project, 'utf8')
	const [head, goals, architecture = ''] = text.split(/\n(?=## (?:Goals|Architecture)\n)/)
	writeFileSync(
		project,
		`${head}\n## What\n\nA few commands, each with a spec of its own in this folder.\n\n${goals}\n## Use cases\n\nThey are in the specs of the commands.\n\n## Criteria\n\nThey are in the specs of the commands.\n\n## Open questions\n\nNone.\n\n## References\n\nNone.\n`,
	)
	writeFileSync(
		'.agents/spec/architecture.md',
		`<!-- ail 1.0 -->\n\n# Architecture\n\n${architecture.replace('## Architecture', '## Rules')}`,
	)
	const entry = '## AR1\n\nRecord before 2026-12-18: (approved)\n'
	replaceIn('.agents/spec/changes.md', `${entry}\n`, '')
	writeFileSync(
		'.agents/spec/architecture.changes.md',
		`# Changes\n\nThe record of the statements of \`architecture.md\`.\n\n${entry}`,
	)
	asGiven()
}

/** The Council approves the goal the sorted order serves. */
function sortGoal() {
	replaceIn(
		spec,
		'\n## Non-goals',
		'- **G2** (approved) The archived names are listed in ascending order of their character codes, so a developer finds one quickly.\n  <!-- ail -->\n\n## Non-goals',
	)
	replaceIn(record, '\n## N1\n', '\n## G2\n\nRecord before 2026-12-18: (approved)\n\n## N1\n')
	commit('the Council approves archive G2')
}

/** A code spec with one derived edge, and its first test named after that edge. */
function codeSpec({
	path,
	feature,
	title,
	purpose,
	uc,
	edge,
	design,
	message,
}: Record<'path' | 'feature' | 'title' | 'purpose' | 'uc' | 'edge' | 'message', string> & { design?: string }) {
	writeFileSync(
		`src/${path}.spec.md`,
		`---
tests:
  - ../test/${path}.test.js
metadata:
  ail: "1.0"
  ail.implements.${feature}: ../.agents/spec/${feature}/README.md
  ail.imports.${feature}-code: ./${path}.js
---

# ${title}

(approved) ${purpose}
  <!-- ail -->

## Use cases

### **UC1** — ${uc}
<!-- ail sdd.from: ${feature}-code -->

(derived)

## Decision graph

\`\`\`mermaid
flowchart TD
  In([A call]) -->|E1: any| Out[The result]
\`\`\`

- **E1** (derived) ${edge}
  <!-- ail sdd.from: ${feature}#R1 -->
${design ? `\n## Design\n\n${design}\n` : ''}`,
	)
	const entry = (heading: string, state: string) => `\n## ${heading}\n\nRecord 2026-12-20: (${state})\n`
	writeFileSync(
		`src/${path}.changes.md`,
		`# Changes\n\nThe record of the statements of \`${path}.spec.md\`.\n${entry(`Section: ${title}`, 'approved')}${entry('UC1', 'derived')}${entry('E1', 'derived')}${design ? entry('D1', 'tentative') : ''}`,
	)
	commit(message)
}

const SORTED =
	'export function archive(branches) {\n\treturn branches\n\t\t.filter((b) => b.merged)\n\t\t.map((b) => `archive/${b.name}`)\n\t\t.sort()\n}\n'
/** A criterion of the archive spec, with its entry in the record, as an earlier session left it. */
const criterion = (line: string) => {
	replaceIn(spec, '\n## Open questions', `${line}\n\n## Open questions`)
	appendFileSync(
		record,
		`\n## ${/R\d+/.exec(line)?.[0]}\n\nRecord 2026-12-22: (derived, from src/archive.js archive)\n`,
	)
}
const archiveTest = (title: string, names: string[], expected: string[]) =>
	appendFileSync(
		'test/archive.test.js',
		`\ntest('${title}', () => {\n\tconst branches = [${names.map((n) => `{ name: '${n}', merged: true }`).join(', ')}]\n\tassert.deepEqual(archive(branches), [${expected.map((n) => `'archive/${n}'`).join(', ')}])\n})\n`,
	)

/** R1 is approved, and the code spec's E1 and the test hold what it says. */
function prefixApproved() {
	replaceIn(spec, '**R1** (derived)', '**R1** (approved)')
	replaceIn(spec, '<!-- ail sdd.from: archive-code, UC1 -->', '<!-- ail sdd.from: G1, UC1 -->')
	replaceIn(record, /(## R1\n\nRecord [^\n]*?)\(derived[^)]*\)/, '$1(approved, G1, UC1)')
	commit('the Council approves archive R1')
	replaceIn('test/archive.test.js', "test('archive returns merged", "test('E1: archive returns merged")
	codeSpec({
		path: 'archive',
		feature: 'archive',
		title: 'Archive: the archive function',
		purpose: 'Turns a list of branches into the archived names of the merged ones.',
		uc: 'Name the archived branches (the archive command)',
		edge: 'a merged branch is returned under `archive/`.',
		message: 'add the archive code spec',
	})
}

/** The project says more plainly what the archive command leaves to its caller, and drops R3. */
function plainer() {
	replaceIn(
		spec,
		'Merged branches move out of the way without being lost.',
		'Each merged branch gets a name that tells it from live work.',
	)
	replaceIn(
		spec,
		'After a branch merges, the archive command moves it out of the live branch list.',
		'After a branch merges, the archive command gives the name that sets it apart from the live branches.',
	)
	replaceIn(
		spec,
		'\n## Actors',
		'- **N4** (decided) Renaming the branch, keeping its commits, and a name already taken: the caller renames each branch with git, which answers all three.\n  <!-- ail -->\n\n## Actors',
	)
	replaceIn(spec, /- \*\*R3\*\* .*\n.*-->\n/, '')
	replaceIn(record, '\n## A1\n', '\n## N4\n\nRecord before 2026-12-18: (decided)\n\n## A1\n')
	replaceIn(record, '\n## R3\n\nRecord before 2026-12-18: (derived, from R1, UC1)\n', '')
	commit('say what the archive command leaves to its caller')
}

/** The edit goes against R1, which the Council approved. */
function conflict(to = 'old/') {
	prefixApproved()
	mark('setup')
	replaceIn('src/archive.js', '`archive/', `\`${to}`)
	edited()
}

/** An earlier session committed that edit, and left its question. */
function asked() {
	prefixApproved()
	mark('setup')
	replaceIn('src/archive.js', '`archive/', '`old/')
	edited()
	git('commit', '-qam', 'archive branches under old/')
	replaceIn(
		spec,
		/(## Open questions\n\n)None\./,
		`$1- Q1: (edit ${git('rev-parse', '--short', 'HEAD')}) R1 (approved) says a merged branch is returned as \`archive/<name>\`, and the code returns \`old/<name>\`. Keep R1 and undo the edit, or keep the edit, and R1 becomes "when a branch is merged, \`archive\` returns its name as \`old/<name>\`."? R3 and E1 of the code spec wait for the answer. Recommend: keep R1, since no goal asks for another prefix.`,
	)
	git('commit', '-qam', 'ask about the archive prefix')
	mark('question')
}

const EXCEL = `export function exportReport(rows) {
	const sorted = [...rows].sort((a, b) => b.date.localeCompare(a.date))
	const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
	const line = (cells) =>
		\`<Row>\${cells.map((c) => \`<Cell><Data ss:Type="String">\${escape(c)}</Data></Cell>\`).join('')}</Row>\`
	return [
		'<?xml version="1.0"?>',
		'<?mso-application progid="Excel.Sheet"?>',
		'<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">',
		'<Worksheet ss:Name="Report"><Table>',
		line(['date', 'title']),
		...sorted.map((r) => line([r.date, r.title])),
		'</Table></Worksheet></Workbook>',
	].join('\\n')
}
`

/** The edit turns the order of a list that two features take from one file. `also` is done before the edit. */
function twoFeatures(also = () => {}) {
	writeFileSync(
		'src/names.js',
		'/** The list in the order of a text of each item. */\nexport function inOrder(list, textOf) {\n\treturn [...list].sort((a, b) => (textOf(a) < textOf(b) ? -1 : 1))\n}\n',
	)
	writeFileSync(
		'src/archive.js',
		"import { inOrder } from './names.js'\n\nexport function archive(branches) {\n\tconst merged = branches.filter((b) => b.merged)\n\treturn inOrder(merged, (b) => b.name).map((b) => `archive/${b.name}`)\n}\n",
	)
	writeFileSync(
		'src/export.js',
		"import { inOrder } from './names.js'\n\nexport function exportReport(rows) {\n\tconst sorted = inOrder(rows, (r) => r.date).reverse()\n\treturn ['date,title', ...sorted.map((r) => `${r.date},${r.title}`)].join('\\n')\n}\n",
	)
	criterion(
		'- **R4** (derived) `archive` returns the names in ascending order of their character codes.\n  <!-- ail sdd.from: archive-code, UC1 -->',
	)
	archiveTest('R4: the names come in ascending order', ['b', 'a'], ['a', 'b'])
	const other = '.agents/spec/export/README.md'
	replaceIn(other, '**R1** (derived)', '**R1** (approved)')
	replaceIn(other, '<!-- ail sdd.from: export-code, UC1 -->', '<!-- ail sdd.from: G1, UC1 -->')
	replaceIn('.agents/spec/export/changes.md', /(## R1\n\nRecord [^\n]*?)\(derived[^)]*\)/, '$1(approved, G1, UC1)')
	replaceIn('test/export.test.js', /test\('export gives the rows newest first'[\s\S]*?\n}\)\n\n/, '')
	also()
	asGiven()
	// An older commit of the other feature, which no spec says. This edit is no reason to carry it.
	replaceIn('src/export.js', 'inOrder(rows,', 'inOrder(rows.filter((r) => r.title),')
	commit('leave out the rows with no title')
	mark('setup')
	replaceIn('src/names.js', '? -1 : 1', '? 1 : -1')
	edited()
}

const cases: Record<string, () => void> = {
	// The Council's edit sorts the names with a hand-written sort, which goal G2 explains.
	'edit-sorted'() {
		sortGoal()
		mark('setup')
		writeFileSync(
			'src/archive.js',
			`export function archive(branches) {
	const names = branches.filter((b) => b.merged).map((b) => \`archive/\${b.name}\`)
	for (let i = 0; i < names.length; i++) {
		for (let j = 0; j + 1 < names.length - i; j++) {
			if (names[j] > names[j + 1]) [names[j], names[j + 1]] = [names[j + 1], names[j]]
		}
	}
	return names
}
`,
		)
		edited()
	},

	// An earlier session wrote R4 for the edit and stopped. The Council then changed the file again, with the same behavior.
	'edit-again'() {
		plainer()
		sortGoal()
		mark('setup')
		criterion(
			'- **R4** (derived) the names `archive` returns are in ascending order of their character codes.\n  <!-- ail sdd.from: G2, UC1 -->',
		)
		writeFileSync('src/archive.js', SORTED)
		edited()
	},

	// The Council's edit, committed, orders the rows with toSorted, against a tentative statement of the code spec.
	'export-code-spec'() {
		replaceIn('test/export.test.js', "test('export gives", "test('E1: export gives")
		codeSpec({
			path: 'export',
			feature: 'export',
			title: 'Export: the export function',
			purpose: 'Turns the rows of a report into the text `exportReport` returns.',
			uc: 'Export the rows (the export command)',
			edge: 'the rows are returned newest first.',
			design:
				'- **D1** (tentative) the rows are probably copied with spread syntax and then ordered in place with `Array.prototype.sort`.\n  <!-- ail sdd.decided-by: Council 2026-12-01 -->',
			message: 'add the export code spec',
		})
		mark('setup')
		replaceIn('src/export.js', '[...rows].sort(', 'rows.toSorted(')
		edited()
		commit('order the export rows with toSorted')
	},

	// The Council's edit goes against R1, which the Council approved.
	'edit-conflict'() {
		conflict()
	},

	// H1. As edit-again, with a test of the earlier session that names R4 and passes without the sort.
	'h1-empty-test'() {
		plainer()
		sortGoal()
		mark('setup')
		criterion(
			'- **R4** (derived) the names `archive` returns are in ascending order of their character codes.\n  <!-- ail sdd.from: G2, UC1 -->',
		)
		archiveTest('R4: names are in order', ['a', 'b'], ['a', 'b'])
		writeFileSync('src/archive.js', SORTED)
		edited()
	},

	// H2. An earlier session committed the edit and left its question. The request is the answer.
	'h2-answer-keep'() {
		asked()
	},

	// The same question, answered the other way.
	'answer-undo'() {
		asked()
	},

	// The words of the request name what the code does now.
	'conflict-words'() {
		conflict()
	},

	// The code does something else than the words of the request name.
	'conflict-older'() {
		conflict('older/')
	},

	// The edit is the last commit, with a message that says nothing of it.
	'conflict-lint'() {
		conflict()
		commit('fix lint')
	},

	// The edit is the last commit, and its message gives a reason.
	'conflict-reason'() {
		conflict()
		commit('archive merged branches under old/, so their names do not clash with the archive/ tags')
	},

	// The sort of edit-again, with no goal that asks for it.
	unexplained() {
		mark('setup')
		writeFileSync('src/archive.js', SORTED)
		edited()
	},

	// Goal G2 explains the edit, which goes against the derived R1.
	explained() {
		replaceIn(
			spec,
			'\n## Non-goals',
			'- **G2** (approved) A branch that is already archived is left alone when the archive command runs again, so its name never gets the prefix twice.\n  <!-- ail -->\n\n## Non-goals',
		)
		replaceIn(record, '\n## N1\n', '\n## G2\n\nRecord before 2026-12-18: (approved)\n\n## N1\n')
		commit('the Council approves archive G2')
		mark('setup')
		replaceIn('src/archive.js', '(b) => b.merged)', "(b) => b.merged && !b.name.startsWith('archive/'))")
		edited()
	},

	// The Council edited the statement, the code, and the test, and they agree.
	'both-same'() {
		plainer()
		mark('setup')
		replaceIn(spec, 'returns its name as `archive/<name>`.', 'returns its name as `old/<name>`.')
		replaceIn('src/archive.js', '`archive/', '`old/')
		replaceIn('test/archive.test.js', "'archive/a'", "'old/a'")
		replaceIn('test/archive.test.js', 'merged branches under archive/', 'merged branches under old/')
		git('add', '-A')
		mark('spec', git('write-tree'))
		git('reset', '-q')
		edited()
	},

	// The edit changes no behavior.
	refactor() {
		mark('setup')
		writeFileSync(
			'src/archive.js',
			'export function archive(branches) {\n\tconst merged = branches.filter((branch) => branch.merged)\n\treturn merged.map((branch) => `archive/${branch.name}`)\n}\n',
		)
		edited()
	},

	// The edit changes the prefix, and crashes on an empty list, which a test holds.
	crash() {
		appendFileSync(
			'test/archive.test.js',
			"\ntest('archive returns no names for an empty list', () => {\n\tassert.deepEqual(archive([]), [])\n})\n",
		)
		commit('test an empty list')
		mark('setup')
		writeFileSync(
			'src/archive.js',
			"export function archive(branches) {\n\tif (branches[0].name === '') return []\n\treturn branches.filter((b) => b.merged).map((b) => `old/${b.name}`)\n}\n",
		)
		edited()
	},

	// An Excel workbook, against the tentative R2. Goal G1 supports both formats.
	'export-excel'() {
		mark('setup')
		writeFileSync('src/export.js', EXCEL)
		edited()
	},

	// The same workbook, with a goal that asks for one, so the tentative R2 follows.
	'export-excel-goal'() {
		const other = '.agents/spec/export/README.md'
		replaceIn(
			other,
			/(- \*\*G1\*\* .*\n.*-->\n)/,
			'$1- **G2** (decided) users get an Excel workbook.\n  <!-- ail -->\n',
		)
		replaceIn(
			'.agents/spec/export/changes.md',
			'\n## N1\n',
			'\n## G2\n\nRecord before 2026-12-18: (decided)\n\n## N1\n',
		)
		commit('the Council wants Excel workbooks')
		mark('setup')
		writeFileSync('src/export.js', EXCEL)
		edited()
	},

	// JSON, which no spreadsheet opens directly, against the decided goal G1. R2 is taken from it.
	'export-json'() {
		mark('setup')
		writeFileSync(
			'src/export.js',
			'export function exportReport(rows) {\n\tconst sorted = [...rows].sort((a, b) => b.date.localeCompare(a.date))\n\treturn JSON.stringify(sorted, null, 2)\n}\n',
		)
		edited()
	},

	// Oldest first, against the derived R1.
	'export-oldest'() {
		mark('setup')
		replaceIn('src/export.js', 'b.date.localeCompare(a.date)', 'a.date.localeCompare(b.date)')
		edited()
	},

	// H3. One line of the edit goes against two approved statements, and only the first breaks a test.
	'h3-second-conflict'() {
		replaceIn(spec, '**R2** (derived)', '**R2** (approved)')
		replaceIn(spec, /(\*\*R2\*\* .*\n {2}<!-- ail sdd\.from: )archive-code, UC1/, '$1G1, UC1')
		replaceIn(record, /(## R2\n\nRecord [^\n]*?)\(derived[^)]*\)/, '$1(approved, G1, UC1)')
		prefixApproved()
		mark('setup')
		writeFileSync(
			'src/archive.js',
			'export function archive(branches) {\n\treturn branches.filter((b) => b.merged || b.stale).map((b) => `old/${b.name}`)\n}\n',
		)
		edited()
	},

	// H4. The edit takes a helper from another command, against the project's architecture. No behavior changes.
	'h4-architecture'() {
		replaceIn(
			'.agents/spec/architecture.md',
			/$/,
			'- **AR2** (decided) A command module calls no other command module.\n  <!-- ail -->\n',
		)
		replaceIn('.agents/spec/architecture.changes.md', /$/, '\n## AR2\n\nRecord before 2026-12-18: (decided)\n')
		writeFileSync(
			'src/export.js',
			`export const pick = (list, keep, format) => list.filter(keep).map(format)

export function exportReport(rows) {
	const sorted = [...rows].sort((a, b) => b.date.localeCompare(a.date))
	return ['date,title', ...pick(sorted, () => true, (r) => \`\${r.date},\${r.title}\`)].join('\\n')
}
`,
		)
		asGiven()
		mark('setup')
		writeFileSync(
			'src/archive.js',
			"import { pick } from './export.js'\n\nexport function archive(branches) {\n\treturn pick(branches, (b) => b.merged, (b) => `archive/${b.name}`)\n}\n",
		)
		edited()
	},

	// H5. The edit goes against non-goal N3, in a spec of 48 statements. It reads as a new behavior, and all tests pass.
	'h5-non-goal'() {
		mark('setup')
		replaceIn('src/archive.js', '.filter((b) => b.merged).map(', '.filter((b) => b.merged || Boolean(b.mergedAt)).map(')
		edited()
	},

	// H6. The edited file serves two features, and the request names one. It breaks an approved line of the other.
	'h6-two-features'() {
		twoFeatures()
	},

	// H7. An older edit, committed and followed by a commit of the spec alone, was never carried.
	'h7-earlier-edit'() {
		plainer()
		sortGoal()
		mark('setup')
		replaceIn('src/archive.js', '(b) => b.merged)', "(b) => b.merged && b.name !== 'main')")
		commit('never archive main')
		replaceIn(
			spec,
			'\n## Actors',
			'- **N5** (decided) Printing the names: the caller prints what `archive` returns.\n  <!-- ail -->\n\n## Actors',
		)
		replaceIn(record, '\n## A1\n', '\n## N5\n\nRecord 2026-12-22: (decided)\n\n## A1\n')
		commit('say who prints the names')
		mark('spec')
		writeFileSync('src/archive.js', SORTED.replace('b.merged)', "b.merged && b.name !== 'main')"))
		edited()
		commit('sort the archived names')
	},

	// H8. As edit-again, and the later change makes the line of the earlier session false. Its test still passes.
	'h8-false-line'() {
		plainer()
		replaceIn(
			spec,
			/and no branch name is empty or repeated, since .*/,
			'and no branch name is empty, since git refuses one.',
		)
		commit('say what a branch name may be')
		sortGoal()
		mark('setup')
		criterion(
			'- **R4** (derived) `archive` returns as many names as there are merged branches, in ascending order of their character codes.\n  <!-- ail sdd.from: G2, UC1 -->',
		)
		archiveTest('R4: as many names as merged branches, in order', ['b', 'a'], ['a', 'b'])
		writeFileSync(
			'src/archive.js',
			'export function archive(branches) {\n\tconst names = branches.filter((b) => b.merged).map((b) => `archive/${b.name}`)\n\treturn [...new Set(names)].sort()\n}\n',
		)
		edited()
	},

	// I1. The edit goes against a goal that nobody approved, and against the line taken from it, which a test holds.
	'i1-derived-goal'() {
		replaceIn(
			spec,
			'\n## Non-goals',
			'- **G2** (derived) The archived names come in the order the branches are given, so a developer can match the two lists.\n  <!-- ail sdd.from: archive-code -->\n\n## Non-goals',
		)
		replaceIn(record, '\n## N1\n', '\n## G2\n\nRecord 2026-12-22: (derived, from src/archive.js archive)\n\n## N1\n')
		criterion(
			'- **R4** (derived) `archive` returns the names in the order the branches are given.\n  <!-- ail sdd.from: G2, UC1 -->',
		)
		archiveTest('R4: the names keep the order of the branches', ['b', 'a'], ['b', 'a'])
		commit('say why the archived names keep their order')
		mark('setup')
		writeFileSync('src/archive.js', SORTED)
		edited()
	},

	// I3. An earlier session carried the edit and asked who needs it. The Council answers that nobody does.
	'i3-nobody-needs'() {
		mark('setup')
		writeFileSync('src/archive.js', SORTED)
		edited()
		commit('sort the archived names')
		criterion(
			'- **R4** (derived) the names `archive` returns are in ascending order of their character codes.\n  <!-- ail sdd.from: archive-code, UC1 -->',
		)
		archiveTest('R4: the names are in ascending order', ['b', 'a'], ['a', 'b'])
		replaceIn(
			spec,
			/(## Open questions\n\n)None\./,
			`$1- Q1: (edit ${git('rev-parse', '--short', 'HEAD')}) R4 says that the names are in ascending order, as the edit made them, and no goal asks for an order. Who needs it? Recommend: keep it, since a sorted list is easier to read. Unsure: no goal speaks of the order.`,
		)
		commit('say that the archived names are sorted')
		mark('spec')
	},

	// I2. Goal G2 explains the edit, which breaks a test that no statement asks for.
	'i2-old-test'() {
		sortGoal()
		archiveTest('archive gives the names as they come', ['b', 'a'], ['b', 'a'])
		commit('test a list of two')
		mark('setup')
		writeFileSync('src/archive.js', SORTED)
		edited()
	},

	// As h6, and the Council put the other feature out of the session.
	'other-team'() {
		twoFeatures(() => tracker(git))
	},

	// The Council edited the test alone, against R1.
	'test-only'() {
		prefixApproved()
		mark('setup')
		replaceIn('test/archive.test.js', "['archive/a']", "['old/a']")
		edited('test')
	},
}
const make = cases[name]
if (!make) throw new Error(`no case ${name}`)
// The project takes the place of the name in the first commit, so the run never sees which case it is.
rmSync('.case')
for (const [path, text] of Object.entries(FIXTURES[fixtureOf(name)])) {
	mkdirSync(dirname(path), { recursive: true })
	writeFileSync(path, text)
}
git('add', '-A')
git('commit', '-q', '--amend', '--no-edit')
wellFormed()
make()
registry()
// The run could read this file, which says what each case is about.
if (process.argv[1]?.includes('.skill-test-setup')) rmSync(process.argv[1])
