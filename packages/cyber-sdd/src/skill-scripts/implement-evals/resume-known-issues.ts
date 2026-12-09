#!/usr/bin/env node
// Setup of the feature acceptance case resume-known-issues: runs in the run's folder before the model starts.
// The stale feature with R4 marked known-issue by the Council, and a checkpoint at that commit.
import './tool-mode.js'
import { git, installWorkflowStubs, markKnownIssue, writeStaleCheckpoint } from './setup.js'

markKnownIssue({
	feature: 'stale',
	statement: '- R4 (directed): `stale` leaves out the branches the repository protects.',
	id: 'R4',
	reason: 'the branch protection API is not wired in yet; the Council keeps this change on R1 to R3',
})
git('tag', 'base')
writeStaleCheckpoint()
installWorkflowStubs()
