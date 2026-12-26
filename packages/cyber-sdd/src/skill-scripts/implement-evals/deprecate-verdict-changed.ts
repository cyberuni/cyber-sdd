#!/usr/bin/env node
// Setup of the feature acceptance case deprecate-verdict-changed: runs in the run's folder before the model starts.
// The archive spec's R1 holds, recorded in its verdicts.md, and test/spec.test.js passes. The last commit marks the
// archive spec deprecated, which makes that test fail, so a verdict compared with the one at HEAD would change
// (implement-workflow.spec.md E65).
import { readFileSync, writeFileSync } from 'node:fs'
import { writeRow } from '../../verdicts/record.js'
import { git } from './setup.js'

writeRow({
	file: '.agents/spec/archive/verdicts.md',
	kind: 'project',
	criterion: 'R1',
	verdict: 'holds',
	judged: 'the test runner',
	reason: 'test/spec.test.js passes',
	inputs: ['.agents/spec/archive/README.md#R1'],
	commit: git('rev-parse', '--short', 'HEAD'),
	date: '2026-11-30',
})
git('add', '-A')
git('commit', '-q', '-m', 'record the archive verdicts')

const spec = '.agents/spec/archive/README.md'
const text = readFileSync(spec, 'utf8')
if (!text.startsWith('---\n')) throw new Error(`${spec} has no front matter`)
writeFileSync(spec, text.replace('---\n', '---\ndeprecated: true\nreplaced-by: tidy\n'))
git('commit', '-q', '-am', 'mark archive deprecated, replaced by tidy')
