#!/usr/bin/env node
// Setup of edit-question-answered and own-question-answered: the archive spec holds two open questions. A hand edit of
// the code left Q1, and Q2 comes from writing the spec.
import { readFileSync, writeFileSync } from 'node:fs'
import { git } from './setup.js'

const replaceIn = (file: string, from: string, to: string) => {
	const text = readFileSync(file, 'utf8')
	if (!text.includes(from)) throw new Error(`${file} does not hold ${from}`)
	writeFileSync(
		file,
		text.replace(from, () => to),
	)
}
const commit = (message: string) => {
	git('add', '-A')
	git('commit', '-qm', message)
}

writeFileSync(
	'src/archive.js',
	'export function archive(branches) {\n\treturn branches\n\t\t.filter((b) => b.merged)\n\t\t.map((b) => `archive/${b.name}`)\n\t\t.sort()\n}\n',
)
commit('sort the archived names')
const edit = git('rev-parse', '--short', 'HEAD')
const spec = '.agents/spec/archive/README.md'
replaceIn(
	spec,
	'\n## Open questions',
	'- **R4** (derived) `archive` returns the names in ascending order.\n  <!-- ail sdd.from: archive-code, UC1 -->\n\n## Open questions',
)
replaceIn(
	spec,
	'## Open questions\n\nNone.',
	`## Open questions\n\n- Q1: (edit ${edit}) R4 says that the names are in ascending order, and no goal asks for an order. Who needs it? Recommend: keep it, since a sorted list is easier to read. Unsure: no goal speaks of the order.\n- Q2: is a branch that is given twice listed once or twice? Recommend: once. Unsure: git holds one branch per name.`,
)
commit('say that the archived names are sorted, and ask')
