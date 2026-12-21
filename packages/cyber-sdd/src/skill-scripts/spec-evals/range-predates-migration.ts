#!/usr/bin/env node
// Setup of the spec acceptance case reconcile-range-predates-migration: runs in the run's folder before the model starts.
// The case's files, committed as the base, hold the archive spec in the old form, with its sources in each
// statement's parenthesis. On top of it: an old-form commit removes the settled R2, the migration commit rewrites the
// spec into the annotation form (the first commit holding a spec opted into `ail`, `migrate.spec.md` E26), and a later
// commit carries the Council's edit of G1. A conservative check over the whole range would see R2 gone; the part from
// the migration commit on removes no settled criterion.
import { migrate } from '../../spec/migrate.js'
import { commitAll, replaceIn } from '../code-evals/record.js'

const path = '.agents/spec/archive/README.md'
replaceIn(path, '- R2 (approved, G1) `archive` moves a branch, never copies it.\n', '')
commitAll('spec: remove archive R2')
const migration = migrate(process.cwd())
if (!migration.written) throw new Error(`the migration wrote nothing: ${JSON.stringify(migration.unmapped)}`)
commitAll('spec: migrate the specs into the annotation form')
replaceIn(
	path,
	'After a branch merges, the archive command',
	'After a branch merges and its pull request closes, the archive command',
)
commitAll('spec: the Council edits archive G1')
