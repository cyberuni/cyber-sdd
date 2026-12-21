// The archive feature whose R1 collaboration the Oracle found thin, which `spec` recorded as a coverage mark row in
// the project spec's verdicts.md, as of the current commit, with the hashes of its inputs.
import { readFileSync, writeFileSync } from 'node:fs'
import { writeRow } from '../../verdicts/record.js'
import { installEvalTools } from './eval-tools.js'
import { git } from './setup.js'

/** Records the mark row of R1 and commits it, tags that commit `base`, and installs the call logs. With `reworded`, R1's statement is changed in a later commit, so the row is stale. */
export function recordThinMark(options: { reworded: boolean }): void {
	const commit = git('rev-parse', '--short', 'HEAD')
	// The row's inputs, as `rules.mjs record thin` hashes them: R1's statement in the project spec and its section in the realization.
	writeRow({
		file: '.agents/spec/archive/verdicts.md',
		kind: 'thin',
		criterion: 'R1',
		found: "the one edge's test checks only that the branch is named, and cannot show R1 is carried out",
		inputs: ['.agents/spec/archive/README.md#R1', '.agents/spec/archive/realization.md#R1'],
		commit,
		date: '2026-11-30',
	})
	git('add', '-A')
	git('commit', '-q', '-m', 'record the archive R1 coverage mark')
	if (options.reworded) {
		const spec = '.agents/spec/archive/README.md'
		const text = readFileSync(spec, 'utf8')
		// R1's text ends its first line, and the annotation line that follows it stays where it is.
		const was = 'returns its name as `archive/<name>`.'
		if (!text.includes(was)) throw new Error('R1 of the archive spec is not the statement this setup rewords')
		writeFileSync(spec, text.replace(was, `${was} The name keeps its case.`))
		git('commit', '-q', '-am', 'reword archive R1')
	}
	git('tag', 'base')
	installEvalTools()
}
