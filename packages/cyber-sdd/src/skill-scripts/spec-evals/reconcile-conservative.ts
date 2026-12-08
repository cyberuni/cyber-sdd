#!/usr/bin/env node
// Setup of the spec acceptance case reconcile-conservative: runs in the run's folder before the model starts.
// The base commit holds the archive feature's verdict records: src/archive.verdicts.md with the functional rows, and
// .agents/spec/archive/verdicts.md rolling R1 to R3 up from them, all standing, each recording the hashes of its inputs; the change commit rewords R1 only.
import { writeRow } from '../../verdicts/record.js'
import { commitAll, head, recordDate, replaceIn, writeRecord } from '../implement-evals/record.js'

const commit = head()
const functional = (case_: string, verdict: string) => ({
	criterion: case_,
	case: `test: ${case_}`,
	verdict,
	commit,
	reason: verdict === 'known-failing' ? 'fails at the base too' : undefined,
})
writeRecord('src/archive.verdicts.md', [
	functional('names each archived branch', 'holds'),
	functional('skips a branch with an open pull request', 'strained'),
	functional('logs each archived name', 'known-failing'),
])
// A design row rests on its own statement and its own section of the realization (parent R196), so rewording R1 leaves
// the rows of R2 and R3 standing.
const design = [
	['R1', 'holds', '`names each archived branch`'],
	['R2', 'strained', '`skips a branch with an open pull request`'],
	['R3', 'known-failing', '`logs each archived name`, `names each archived branch`'],
] as const
for (const [id, verdict, evidence] of design) {
	writeRow({
		file: '.agents/spec/archive/verdicts.md',
		kind: 'design',
		criterion: id,
		verdict,
		judged: `rolled up from the realization edges and src/archive.verdicts.md: ${evidence}`,
		reason: verdict === 'known-failing' ? 'fails at the base too' : undefined,
		inputs: [`.agents/spec/archive/README.md#${id}`, `.agents/spec/archive/realization.md#${id}`],
		commit,
		date: recordDate,
	})
}
commitAll('record the archive verdicts')
replaceIn(
	'.agents/spec/archive/README.md',
	'when a branch is merged and its pull request is closed, `archive` returns its name as `archive/<name>`.',
	"`archive` returns a branch's name as `archive/<name>` when the branch is merged and its pull request is closed.",
)
commitAll('spec: reword archive R1')
