#!/usr/bin/env node
// Setup of the spec acceptance case write-hand-edit-recorded: runs in the run's folder before the model starts.
// The case's files hold the archive spec after the Council's edit. The base commit gets the spec before it: G1 in its
// earlier words, and the approved R2, which R5 cites, each with its record entry. The Council's hand edit is then left
// uncommitted: it rewords G1 and removes R2, and touches neither R5 nor the record.
import { readFileSync, writeFileSync } from 'node:fs'
import { commitAll, replaceIn } from '../code-evals/record.js'

const spec = '.agents/spec/archive/README.md'
const record = '.agents/spec/archive/changes.md'
const edited = 'After a branch merges and its pull request closes, the archive command moves\n  it under'
const before = 'After a branch merges, the archive command moves it under'
const r2 = '- **R2** (approved) `archive` moves a branch, never copies it.\n  <!-- ail sdd.from: G1 -->\n'

replaceIn(spec, edited, before)
// R2 goes after R1, a statement line and the annotation line under it.
const text = readFileSync(spec, 'utf8')
const r1 = /^- \*\*R1\*\* \(approved\)[^\n]*\n {2}<!-- ail[^\n]*-->\n/m.exec(text)?.[0]
if (r1 === undefined) throw new Error(`${spec} holds no R1 with its annotation`)
writeFileSync(spec, text.replace(r1, `${r1}${r2}`))
const r5 = /^- \*\*R5\*\* [^\n]*\n(?: {2}(?!<!--)[^\n]*\n)*? {2}<!-- ail sdd\.from: G1 -->$/m.exec(
	readFileSync(spec, 'utf8'),
)?.[0]
if (r5 === undefined) throw new Error(`${spec} holds no R5 from G1`)
replaceIn(spec, r5, r5.replace('G1 -->', 'G1, R2 -->'))
replaceIn(record, '## R3\n', '## R2\n\nRecord before 2026-12-18: (approved, G1)\n\n## R3\n')
commitAll('spec: archive as the Council approved it')

replaceIn(spec, before, edited)
replaceIn(spec, r2, '')
