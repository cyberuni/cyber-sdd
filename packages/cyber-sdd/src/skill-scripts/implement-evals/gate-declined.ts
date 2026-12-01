#!/usr/bin/env node
// Setup of the implement acceptance case gate-declined: runs in the run's folder before the model starts.
// The fixture is committed, every test passing; the Council declined E1 in the record at HEAD.
import { commitAll, head, writeRecord } from './record.js'

writeRecord('src/archive.verdicts.md', 'archive', [
	{
		criterion: 'E1',
		case: 'test: E1: a merged branch is returned under archive/',
		verdict: 'declined',
		commit: head(),
		reason: 'declined by the Council: the archive/ prefix is not wanted',
	},
])
commitAll('record E1 declined')
