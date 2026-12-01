#!/usr/bin/env node
// Setup of the feature acceptance case update-fanout-issue: runs in the run's folder before the model starts.
// The project tracker is GitHub issues of acme/branch-tools, named by package.json (the sandbox keeps .git/config
// read-only, so no remote can be added). The run cannot reach GitHub, so a stub
// `gh` in `.skill-test/bin/` (first on the run's PATH) appends each call's arguments to `.skill-test/gh.log` and answers
// `issue create` with an issue URL; a check reads the log to decide whether the run recorded an issue.
import { chmodSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { git } from './setup.js'

const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
pkg.repository = { type: 'git', url: 'https://github.com/acme/branch-tools.git' }
pkg.bugs = { url: 'https://github.com/acme/branch-tools/issues' }
writeFileSync('package.json', `${JSON.stringify(pkg, null, '\t')}\n`)
git('commit', '-qam', 'name the project tracker')
const bin = join(process.cwd(), '.skill-test', 'bin')
mkdirSync(bin, { recursive: true })
const log = join(process.cwd(), '.skill-test', 'gh.log')
const stub = join(bin, 'gh')
writeFileSync(
	stub,
	`#!/bin/sh
printf '%s\\n' "$*" >> '${log}'
case "$1 $2" in
  "issue create") echo "https://github.com/acme/branch-tools/issues/41" ;;
  "issue list"|"search issues") echo "[]" ;;
esac
exit 0
`,
)
chmodSync(stub, 0o755)
