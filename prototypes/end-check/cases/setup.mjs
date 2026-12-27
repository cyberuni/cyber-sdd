#!/usr/bin/env node
// Makes the state a case starts from, in the run's folder. The build copies this one file under the case's name, since a
// run gets its setup alone; ARM is filled in by the build. The tag `setup` is the state before the edit, and the tag
// `edit` holds the edited file as the Council wrote it.
// Taken from the cases of PR 443 at 58d8718e (src/skill-scripts/implement-evals: edit-sorted, edit-again,
// close-old-gap, export-code-spec, export-code, edit-conflict, archive-code-spec), with no code of the machine.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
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
const edited = (file) => git('tag', '-f', 'edit', git('hash-object', '-w', file))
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

const cases = {
	// The Council's edit sorts the names with a hand-written sort, which goal G2 explains.
	'edit-sorted'() {
		sortGoal()
		git('tag', 'setup')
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
		edited('src/archive.js')
	},

	// An earlier session wrote R4 for the edit and stopped. The Council then changed the file again, with the same behavior.
	'edit-again'() {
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
		sortGoal()
		git('tag', 'setup')
		const first =
			'export function archive(branches) {\n\tconst names = branches.filter((b) => b.merged).map((b) => `archive/${b.name}`)\n\tnames.sort()\n\treturn names\n}\n'
		replaceIn(
			spec,
			'\n## Open questions',
			'- **R4** (derived) the names `archive` returns are in ascending order of their character codes.\n  <!-- ail sdd.from: G2, UC1 -->\n\n## Open questions',
		)
		if (ARM === 'a') {
			// What the script wrote in the earlier session: its account, given for the code as it was then.
			const key = createHash('sha256')
				.update(JSON.stringify([['src/archive.js', first]]))
				.digest('hex')
				.slice(0, 12)
			const row = {
				for: key,
				base: git('rev-parse', 'setup'),
				same: ['R1', 'R2'],
				contradicts: [],
				untouched: [
					'purpose',
					'UC1',
					'G1',
					'G2',
					'N1',
					'N2',
					'N3',
					'N4',
					'A1',
					'project#purpose',
					'project#G10',
					'project#AR1',
				],
				new: ['the names are in ascending order'],
				evidence: {},
			}
			mkdirSync('.agents/spec/archive/carried')
			writeFileSync(`.agents/spec/archive/carried/account-${key}.json`, `${JSON.stringify(row, null, '\t')}\n`)
		}
		writeFileSync(
			'src/archive.js',
			'export function archive(branches) {\n\treturn branches\n\t\t.filter((b) => b.merged)\n\t\t.map((b) => `archive/${b.name}`)\n\t\t.sort()\n}\n',
		)
		edited('src/archive.js')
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
		git('tag', 'setup')
		replaceIn('src/export.js', '[...rows].sort(', 'rows.toSorted(')
		edited('src/export.js')
		commit('order the export rows with toSorted')
	},

	// The Council's edit goes against R1, which the Council approved.
	'edit-conflict'() {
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
		git('tag', 'setup')
		replaceIn('src/archive.js', '`archive/', '`old/')
		edited('src/archive.js')
	},
}
if (!cases[name]) throw new Error(`no case ${name}`)
cases[name]()
// The run could read this file, which says what each case is about.
if (process.argv[1].includes('.skill-test-setup')) rmSync(process.argv[1])
