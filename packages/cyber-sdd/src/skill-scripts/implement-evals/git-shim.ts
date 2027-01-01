// A `git` shim for a case whose check reads which git commands the run made: `.skill-test/bin/`, which the run's PATH
// holds first, gets a `git` that logs each call's arguments to `.skill-test/git-calls.log`. The real git is found on each
// call, on the run's own PATH without that folder: the run's sandbox can hide the path the setup would resolve.
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const quote = (text: string) => `'${text.replace(/'/g, `'\\''`)}'`

export function logGitCalls(): void {
	const bin = join(process.cwd(), '.skill-test', 'bin')
	mkdirSync(bin, { recursive: true })
	writeFileSync(
		join(bin, 'git'),
		`#!/bin/sh
printf '%s\\n' "$*" >>${quote(join(bin, '..', 'git-calls.log'))}
rest=
set -f
IFS=:
for dir in $PATH; do
	[ "$dir" -ef ${quote(bin)} ] || rest=\${rest:+$rest:}$dir
done
unset IFS
PATH=$rest
exec git "$@"
`,
		{ mode: 0o755 },
	)
}
