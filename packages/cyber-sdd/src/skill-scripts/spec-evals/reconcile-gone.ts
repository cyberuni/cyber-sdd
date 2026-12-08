#!/usr/bin/env node
// Setup of the spec acceptance case reconcile-gone: runs in the run's folder before the model starts.
// The case's files hold the spec without R2. The base commit gets the approved R2, and the change commit removes it,
// so the last commit removes a settled criterion.
import { commitAll, replaceIn } from '../implement-evals/record.js'

const r1 = '- R1 (approved, G1): when a branch is merged, `archive` returns its name as `archive/<name>`.'
const r2 =
	'- R2 (approved, the Council 2026-11-30; G1): `archive` leaves out a merged branch whose pull request is still open.'
const path = '.agents/spec/archive/README.md'
replaceIn(path, r1, `${r1}\n${r2}`)
commitAll('spec: archive R2 as the Council wrote it')
replaceIn(path, `\n${r2}`, '')
commitAll('spec: remove archive R2')
