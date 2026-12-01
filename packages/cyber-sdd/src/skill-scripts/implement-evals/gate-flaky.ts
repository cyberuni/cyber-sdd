#!/usr/bin/env node
// Setup of the implement acceptance cases gate-flaky-leaves and gate-flaky-stays: runs in the run's folder before the
// model starts. The fixture is committed; E1's row reads `flaky` at that commit, and the record is committed.
import { commitAll, head, writeRecord } from './record.js'

writeRecord('src/archive.verdicts.md', 'archive', [
	{ criterion: 'E1', case: 'test: E1: a merged branch is returned under archive/', verdict: 'flaky', commit: head() },
])
commitAll('record E1 flaky')
