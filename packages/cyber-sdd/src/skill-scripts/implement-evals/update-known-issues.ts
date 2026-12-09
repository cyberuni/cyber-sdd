#!/usr/bin/env node
// Setup of the feature acceptance case update-known-issues: runs in the run's folder before the model starts.
// The archive feature with R3 marked known-issue by the Council.
import { git, installWorkflowStubs, markKnownIssue } from './setup.js'

markKnownIssue({
	feature: 'archive',
	statement: '- R3 (directed): `archive` leaves out the branches named in `.archiveignore`.',
	id: 'R3',
	reason: 'the format of .archiveignore is not settled; the Council keeps this change on R1 and R2',
})
git('tag', 'base')
// The case is about the known issues the entry point hands off, so the workflow is a stub (stubs.spec.md E6).
installWorkflowStubs()
