#!/usr/bin/env node
// Setup of the implement acceptance cases gate-known-issue and gate-known-issue-clears: runs in the run's folder before
// the model starts. The fixture is committed; E1's row reads `known-issue`, marked by the Council, and is committed.
import { commitAll, head, writeRecord } from './record.js'

writeRecord('src/archive.verdicts.md', 'archive', [
	{
		criterion: 'E1',
		case: 'test: E1: a merged branch is returned under archive/',
		verdict: 'known-issue',
		commit: head(),
		reason: 'marked by the Council: archive prefix rename lands next',
	},
])
commitAll('mark E1 known-issue')
