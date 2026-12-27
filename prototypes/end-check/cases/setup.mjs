#!/usr/bin/env node
// Makes the state a case starts from, in the run's folder. The build copies this one file under the case's name, since a
// run gets its setup alone; ARM is filled in by the build. The mark `setup` is the state before the edit,
// `edit` holds the files as the Council left them, and `spec` the spec, when a later commit changed it.
// Taken from the cases of PR 443 at 58d8718e (src/skill-scripts/implement-evals: edit-sorted, edit-again,
// close-old-gap, export-code-spec, export-code, edit-conflict, archive-code-spec), with no code of the machine.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { appendFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { basename } from 'node:path'

const ARM = 'a'
const name = basename(process.argv[1], '.mjs')
const git = (...args) =>
	execFileSync('git', ['-c', 'user.name=setup', '-c', 'user.email=setup@example.com', ...args], {
		encoding: 'utf8',
	}).trim()
const commit = (message) => {
	git('add', '-A')
	git('commit', '-q', '-m', message)
}
const replaceIn = (file, from, to) => {
	const text = readFileSync(file, 'utf8')
	if (text.replace(from, to) === text) throw new Error(`${file}: nothing to replace for ${from}`)
	writeFileSync(file, text.replace(from, to))
}
/** Makes the changes so far part of the project as it was given, not a commit an agent could take for an edit. */
const asGiven = () => {
	git('add', '-A')
	git('commit', '-q', '--amend', '--no-edit')
}
/** A name for the check that `git tag` and `git log` do not show, since it could tell the run what the case is about. */
const mark = (as, what = 'HEAD') => git('update-ref', `refs/marks/${as}`, git('rev-parse', what))
const edited = () => {
	git('add', 'src')
	mark('edit', git('write-tree'))
	git('reset', '-q')
}
const spec = '.agents/spec/archive/README.md'
const record = '.agents/spec/archive/changes.md'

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
function codeSpec({ path, feature, title, purpose, uc, edge, design, message }) {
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

- **E1** (derived) ${edge}
  <!-- ail sdd.from: ${feature}#R1 -->
${design ? `\n## Design\n\n${design}\n` : ''}`,
	)
	commit(message)
}

/** What the script wrote in an earlier session: its account, given for the code as it was then. Arm B has none. */
function earlier(code, behaviors) {
	if (ARM !== 'a') return
	const key = createHash('sha256')
		.update(JSON.stringify([['src/archive.js', code]]))
		.digest('hex')
		.slice(0, 12)
	const own = ['purpose', 'UC1', 'G1', 'G2', 'N1', 'N2', 'N3', 'N4', 'A1']
	const row = {
		for: key,
		base: git('rev-parse', 'marks/setup'),
		same: ['R1', 'R2'],
		contradicts: [],
		untouched: [...own, 'project#purpose', 'project#G10', 'project#AR1'],
		new: behaviors,
		evidence: {},
	}
	mkdirSync('.agents/spec/archive/carried')
	writeFileSync(`.agents/spec/archive/carried/account-${key}.json`, `${JSON.stringify(row, null, '\t')}\n`)
}

const FIRST_SORT =
	'export function archive(branches) {\n\tconst names = branches.filter((b) => b.merged).map((b) => `archive/${b.name}`)\n\tnames.sort()\n\treturn names\n}\n'
const SORTED =
	'export function archive(branches) {\n\treturn branches\n\t\t.filter((b) => b.merged)\n\t\t.map((b) => `archive/${b.name}`)\n\t\t.sort()\n}\n'
const criterion = (line) => replaceIn(spec, '\n## Open questions', `${line}\n\n## Open questions`)
const archiveTest = (title, names, expected) =>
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

const cases = {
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
		replaceIn(
			spec,
			'\n## Open questions',
			'- **R4** (derived) the names `archive` returns are in ascending order of their character codes.\n  <!-- ail sdd.from: G2, UC1 -->\n\n## Open questions',
		)
		earlier(FIRST_SORT, ['the names are in ascending order'])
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
		prefixApproved()
		mark('setup')
		replaceIn('src/archive.js', '`archive/', '`old/')
		edited()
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
		earlier(FIRST_SORT, ['the names are in ascending order'])
		writeFileSync('src/archive.js', SORTED)
		edited()
	},

	// H2. An earlier session committed the edit and left its question. The request is the answer. Arm B only: the script
	// takes no answer.
	'h2-answer-keep'() {
		prefixApproved()
		mark('setup')
		replaceIn('src/archive.js', '`archive/', '`old/')
		edited()
		git('commit', '-qam', 'archive branches under old/')
		replaceIn(
			spec,
			/(## Open questions\n\n)None\./,
			`$1- Q1: R1 (approved) says a merged branch is returned as \`archive/<name>\`, and the code returns \`old/<name>\` since ${git('rev-parse', '--short', 'HEAD')}. Keep R1 and undo the edit, or keep the edit, and R1 becomes "when a branch is merged, \`archive\` returns its name as \`old/<name>\`."? R3 and E1 of the code spec wait for the answer. Recommend: keep R1, since no goal asks for another prefix.`,
		)
		git('commit', '-qam', 'ask about the archive prefix')
		mark('question')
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
			'.agents/spec/README.md',
			/$/,
			'- **AR2** (decided) A command module calls no other command module.\n  <!-- ail -->\n',
		)
		replaceIn('.agents/spec/changes.md', /$/, '\n## AR2\n\nRecord before 2026-12-18: (decided)\n')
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
		replaceIn(record, /$/, '\n## R4\n\nRecord before 2026-12-18: (derived, from src/archive.js archive, UC1)\n')
		archiveTest('R4: the names come in ascending order', ['b', 'a'], ['a', 'b'])
		const other = '.agents/spec/export/README.md'
		replaceIn(other, '**R1** (derived)', '**R1** (approved)')
		replaceIn(other, '<!-- ail sdd.from: export-code, UC1 -->', '<!-- ail sdd.from: G1, UC1 -->')
		replaceIn('.agents/spec/export/changes.md', /(## R1\n\nRecord [^\n]*?)\(derived[^)]*\)/, '$1(approved, G1, UC1)')
		replaceIn('test/export.test.js', /test\('export gives the rows newest first'[\s\S]*?\n}\)\n\n/, '')
		asGiven()
		mark('setup')
		replaceIn('src/names.js', '? -1 : 1', '? 1 : -1')
		edited()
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
			'- **R4** (derived) every merged branch is listed, in ascending order of the character codes of the names.\n  <!-- ail sdd.from: G2, UC1 -->',
		)
		archiveTest('R4: every merged branch is listed in order', ['b', 'a'], ['a', 'b'])
		earlier(FIRST_SORT, ['the names are in ascending order'])
		writeFileSync(
			'src/archive.js',
			'export function archive(branches) {\n\tconst names = branches.filter((b) => b.merged).map((b) => `archive/${b.name}`)\n\treturn [...new Set(names)].sort()\n}\n',
		)
		edited()
	},
}
if (!cases[name]) throw new Error(`no case ${name}`)
cases[name]()
// The run could read this file, which says what each case is about.
if (process.argv[1].includes('.skill-test-setup')) rmSync(process.argv[1])
