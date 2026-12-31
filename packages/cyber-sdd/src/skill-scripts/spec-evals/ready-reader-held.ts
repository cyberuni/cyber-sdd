#!/usr/bin/env node
// Setup of the case ready-reader-not-due: runs in the run's folder before the model starts. The independent reader ran
// before the Council settled N7, so the spec holds one settled non-goal its run has not seen, which calls for no new run.
import { join } from 'node:path'
import { recordReader } from '../../verdicts/reader.js'
import { commitAll, replaceIn } from '../code-evals/record.js'

const spec = '.agents/spec/archive/README.md'
const root = process.cwd()
const target = { root, file: '.agents/spec/archive/verdicts.md', spec: join(root, spec) }
const n7 = '- **N7** (decided) Previewing a run, or archiving only some of the merged branches.\n  <!-- ail -->\n'
replaceIn(spec, n7, '')
recordReader(target, 'haiku')
commitAll('review: the independent reader of the archive spec')
replaceIn(spec, '\n## Actors', `${n7}\n## Actors`)
commitAll('spec: settle that archive previews nothing')
