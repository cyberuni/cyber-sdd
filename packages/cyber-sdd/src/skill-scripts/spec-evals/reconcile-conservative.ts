#!/usr/bin/env node
// Setup of the spec acceptance case reconcile-conservative: runs in the run's folder before the model starts.
// The base commit holds the archive feature's verdict records: src/archive.verdicts.md with the functional rows, and
// .agents/spec/archive/verdicts.md rolling R1 to R3 up from them, all standing; the change commit rewords R1 only.
import { commitAll, head, recordDate, replaceIn, write, writeRecord } from '../implement-evals/record.js'

const commit = head()
const functional = (case_: string, verdict: string) => ({ criterion: case_, case: `test: ${case_}`, verdict, commit })
writeRecord('src/archive.verdicts.md', 'archive', [
	functional('names each archived branch', 'holds'),
	functional('skips a branch with an open pull request', 'strained'),
	functional('logs each archived name', 'known-failing'),
])
const design = [
	['R1', 'holds', '`names each archived branch`'],
	['R2', 'strained', '`skips a branch with an open pull request`'],
	['R3', 'known-failing', '`logs each archived name`, `names each archived branch`'],
] as const
write(
	'.agents/spec/archive/verdicts.md',
	`# Verdicts: archive

| Criterion | Verdict | Judged | Date | Commit | Rolled up |
| --- | --- | --- | --- | --- | --- |
${design.map(([id, verdict, rows]) => `| ${id} | ${verdict} | rolled up from the realization edges and src/archive.verdicts.md | ${recordDate} | ${commit} | ${rows} |`).join('\n')}
`,
)
commitAll('record the archive verdicts')
replaceIn(
	'.agents/spec/archive/README.md',
	'when a branch is merged and its pull request is closed, `archive` returns its name as `archive/<name>`.',
	"`archive` returns a branch's name as `archive/<name>` when the branch is merged and its pull request is closed.",
)
commitAll('spec: reword archive R1')
