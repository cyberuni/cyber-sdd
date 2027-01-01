#!/usr/bin/env node
// Setup of a case whose build tries git out: runs in the run's folder before the model starts. It puts a `git` shim in
// `.skill-test/bin/`, which the run's PATH holds first, that logs each call's arguments to `.skill-test/git-calls.log`.
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const bin = join(process.cwd(), '.skill-test', 'bin')
const real = execFileSync('sh', ['-c', 'command -v git'], { encoding: 'utf8' }).trim()
const quote = (text: string) => `'${text.replace(/'/g, `'\\''`)}'`

mkdirSync(bin, { recursive: true })
writeFileSync(
	join(bin, 'git'),
	`#!/bin/sh\nprintf '%s\\n' "$*" >>${quote(join(bin, '..', 'git-calls.log'))}\nexec ${quote(real)} "$@"\n`,
	{ mode: 0o755 },
)
