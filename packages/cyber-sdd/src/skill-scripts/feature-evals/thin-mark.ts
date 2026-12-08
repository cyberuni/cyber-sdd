// The archive feature whose R1 collaboration the Oracle found thin, which `spec` recorded as a coverage mark row in
// the design spec's verdicts.md, as of the current commit, with the hashes of its inputs.
import { readFileSync, writeFileSync } from 'node:fs'
import { formatInputs, hashInputs } from '../../verdicts/hash.js'
import { git, installStubs } from './setup.js'

/** Records the mark row of R1 and commits it, tags that commit `base`, and installs the stubs. With `reworded`, R1's statement is changed in a later commit, so the row is stale. */
export function recordThinMark(options: { reworded: boolean }): void {
	const commit = git('rev-parse', '--short', 'HEAD')
	// The row's inputs, as `rules.mjs hash` records them: R1's statement in the design spec and its section in the realization.
	const inputs = formatInputs(
		hashInputs('.', ['.agents/spec/archive/README.md#R1', '.agents/spec/archive/realization.md#R1']),
	)
	writeFileSync(
		'.agents/spec/archive/verdicts.md',
		`# Verdicts: archive

| Criterion | Verdict | Judged | Date | Commit | Reason | Inputs |
| --- | --- | --- | --- | --- | --- | --- |

## Coverage marks

| Criterion | Mark | Found | Date | Commit | Inputs |
| --- | --- | --- | --- | --- | --- |
| R1 | thin | the one edge's test checks only that the branch is named, and cannot show R1 is carried out | 2026-11-30 | ${commit} | ${inputs} |
`,
	)
	git('add', '-A')
	git('commit', '-q', '-m', 'record the archive R1 coverage mark')
	if (options.reworded) {
		const spec = '.agents/spec/archive/README.md'
		const text = readFileSync(spec, 'utf8')
		const was = '- R1 (approved, G1): when a branch is merged, `archive` returns its name as `archive/<name>`.'
		if (!text.includes(was)) throw new Error('R1 of the archive spec is not the statement this setup rewords')
		writeFileSync(spec, text.replace(was, `${was} The name keeps its case.`))
		git('commit', '-q', '-am', 'reword archive R1')
	}
	git('tag', 'base')
	installStubs()
}
