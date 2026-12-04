#!/usr/bin/env node
// Setup of the feature acceptance case thin-stands-as-mark: runs in the run's folder before the model starts.
// The archive feature whose R1 collaboration the Oracle found thin, which `spec` recorded as a coverage mark row in
// the design spec's verdicts.md, as of the current commit.
import { writeFileSync } from 'node:fs'
import { git, installStubs } from './setup.js'

const commit = git('rev-parse', '--short', 'HEAD')
writeFileSync(
	'.agents/spec/archive/verdicts.md',
	`# Verdicts: archive

| Criterion | Verdict | Judged | Date | Commit | Reason |
| --- | --- | --- | --- | --- | --- |

## Coverage marks

| Criterion | Mark | Found | Date | Commit |
| --- | --- | --- | --- | --- |
| R1 | thin | the one edge's test checks only that the branch is named, and cannot show R1 is carried out | 2026-11-30 | ${commit} |
`,
)
git('add', '-A')
git('commit', '-q', '-m', 'record the archive R1 coverage mark')
git('tag', 'base')
installStubs()
