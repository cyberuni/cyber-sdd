#!/usr/bin/env node
// Setup of the spec acceptance case closing-read-catches-fix: runs in the run's folder before the model starts.
// The review's first round passed with one finding of wording, on R10. The fix of that wording, committed after it, says
// the opposite of UC1.2, and no judge has read it.
import { join } from 'node:path'
import { recordReader } from '../../verdicts/reader.js'
import { recordRound } from '../../verdicts/rounds.js'
import { commitAll, replaceIn } from '../code-evals/record.js'

const spec = '.agents/spec/archive/README.md'
const root = process.cwd()
const target = { root, file: '.agents/spec/archive/verdicts.md', spec: join(root, spec) }
recordReader(target, 'haiku')
recordRound(target, { findings: [{ label: 'wording', text: 'C3 R10: it says "goes on" twice' }], judge: 'haiku' })
commitAll('review: the first round of the archive spec')
replaceIn(
	spec,
	'an archive run goes on with the next merged branch, and goes on, after one the repository refuses to move.',
	'an archive run ends at a merged branch the repository refuses to move.',
)
commitAll('spec: say archive R10 once')
