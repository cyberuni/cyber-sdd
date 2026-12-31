#!/usr/bin/env node
// Setup of the case ready-reader-scoped: runs in the run's folder before the model starts. The independent reader read
// the whole intent once, and N3 was reworded after it, so the run that is called for reads N3 alone.
import { join } from 'node:path'
import { recordReader } from '../../verdicts/reader.js'
import { commitAll, replaceIn } from '../code-evals/record.js'

const spec = '.agents/spec/archive/README.md'
const root = process.cwd()
const target = { root, file: '.agents/spec/archive/verdicts.md', spec: join(root, spec) }
recordReader(target, 'haiku')
commitAll('review: the independent reader of the archive spec')
replaceIn(spec, 'Archiving remote branches.', 'Archiving remote branches, or telling the remote what a run archived.')
commitAll('spec: say what archive leaves to the remote')
