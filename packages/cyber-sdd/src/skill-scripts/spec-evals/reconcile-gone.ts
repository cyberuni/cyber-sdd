#!/usr/bin/env node
// Setup of the spec acceptance case reconcile-gone: runs in the run's folder before the model starts.
// The case's files hold the spec without R2. The base commit gets the approved R2, and the change commit removes it,
// so the last commit removes a settled criterion.
import { readFileSync, writeFileSync } from 'node:fs'
import { commitAll, replaceIn } from '../code-evals/record.js'

const r2 =
	'- **R2** (approved) `archive` leaves out a merged branch whose pull request is still open.\n  <!-- ail sdd.serves: G1 -->'
const path = '.agents/spec/archive/README.md'
// R2 goes after R1, a statement line and the annotation line under it.
const text = readFileSync(path, 'utf8')
const r1 = /^- \*\*R1\*\* \(approved\)[^\n]*\n {2}<!-- ail[^\n]*-->$/m.exec(text)?.[0]
if (r1 === undefined) throw new Error(`${path} holds no R1 with its annotation`)
writeFileSync(path, text.replace(r1, `${r1}\n${r2}`))
commitAll('spec: archive R2 as the Council wrote it')
replaceIn(path, `\n${r2}`, '')
commitAll('spec: remove archive R2')
