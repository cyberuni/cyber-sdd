#!/usr/bin/env node
// Setup of the case ready-accepts-after-stop: runs in the run's folder before the model starts. The review stopped at a
// limit of one failed round, the Council answered it by rewording N3, and the closing read of that answer left nothing.
// N3 changed after the independent reader ran, so a run is called for.
import { join } from 'node:path'
import { recordReader } from '../../verdicts/reader.js'
import { recordRound } from '../../verdicts/rounds.js'
import { commitAll, replaceIn, write } from '../code-evals/record.js'

const spec = '.agents/spec/archive/README.md'
const root = process.cwd()
const target = { root, file: '.agents/spec/archive/verdicts.md', spec: join(root, spec) }
const judge = 'haiku'
const finding = { label: 'case', text: 'N3: C4 one build tells the remote what a run archived, one does not' } as const
write('.agents/cyber-sdd/config.json', '{ "specReviewRounds": 1 }\n')
recordReader(target, judge)
recordRound(target, { findings: [finding], judge })
replaceIn(spec, 'Archiving remote branches.', 'Archiving branches of a remote.')
recordRound(target, { findings: [finding], judge })
recordRound(target, { council: 'cyber-org/archive#12 Q3', as: 'answers' })
replaceIn(
	spec,
	'Archiving branches of a remote.',
	'Archiving remote branches, or telling the remote what a run archived.',
)
recordRound(target, { findings: [], judge })
commitAll('review: the archive spec after the answer of the Council')
