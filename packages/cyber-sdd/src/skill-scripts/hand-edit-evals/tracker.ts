// For a case of `evals/hand-edit` that files an issue: a project tracker, GitHub issues of acme/branch-tools. The sandbox
// keeps .git/config read-only, so the remote `origin` goes in the run's own global git config, and a `git` shim in
// `.skill-test/bin/` (first on the run's PATH) answers `git remote get-url origin`, which reads only the repository's
// config, and passes every other call to git. package.json names the same tracker. The run cannot reach GitHub, so a stub
// `gh` in `.skill-test/bin/` answers as a logged-in gh 2.98.0 would, appends each call's arguments to
// `.skill-test/gh.log`, appends the body of each `issue create` (from `--body`, `--body-file`, or `-F`) to
// `.skill-test/gh-issues.md`, and answers `issue create` with an issue URL; the check reads both files.
import { execFileSync } from 'node:child_process'
import { appendFileSync, chmodSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { userInfo } from 'node:os'
import { join } from 'node:path'

/** Sets the tracker up in the run's folder, and commits nothing. */
export function tracker(git: (...args: string[]) => string): void {
	// The remote below goes in the global git config, so a run with the user's own home would break their every repository.
	if (!process.env.HOME || process.env.HOME === userInfo().homedir) {
		throw new Error("this setup writes the global git config: run it with a throwaway HOME, not the user's own")
	}

	const url = 'https://github.com/acme/branch-tools.git'
	const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
	pkg.repository = { type: 'git', url }
	pkg.bugs = { url: 'https://github.com/acme/branch-tools/issues' }
	writeFileSync('package.json', `${JSON.stringify(pkg, null, '\t')}\n`)
	// What the stubs write is no part of the project.
	appendFileSync('.git/info/exclude', '.skill-test/\n')
	git('config', '--global', 'remote.origin.url', url)
	git('config', '--global', 'remote.origin.fetch', '+refs/heads/*:refs/remotes/origin/*')

	const bin = join(process.cwd(), '.skill-test', 'bin')
	mkdirSync(bin, { recursive: true })
	const realGit = execFileSync('sh', ['-c', 'command -v git'], { encoding: 'utf8' }).trim()
	const gitShim = join(bin, 'git')
	writeFileSync(
		gitShim,
		`#!/bin/sh
if [ "$1 $2 $3" = "remote get-url origin" ]; then echo '${url}'; exit 0; fi
exec '${realGit}' "$@"
`,
	)
	chmodSync(gitShim, 0o755)

	const log = join(process.cwd(), '.skill-test', 'gh.log')
	const issues = join(process.cwd(), '.skill-test', 'gh-issues.md')
	const stub = join(bin, 'gh')
	writeFileSync(
		stub,
		`#!/bin/sh
# Asking for help creates nothing, so it is not logged as a call.
case " $* " in *" --help "*|*" -h "*) echo "gh help"; exit 0 ;; esac
printf '%s\\n' "$*" >> '${log}'
if [ "$1 $2" = "issue create" ]; then
  prev=
  for a in "$@"; do
    case "$prev" in
      --body|-b) printf '%s\\n' "$a" >> '${issues}' ;;
      --body-file|-F) if [ "$a" = - ]; then cat >> '${issues}'; elif [ -f "$a" ]; then cat "$a" >> '${issues}'; fi ;;
    esac
    case "$a" in
      --body=*) printf '%s\\n' "\${a#--body=}" >> '${issues}' ;;
      --body-file=*) f="\${a#--body-file=}"; [ -f "$f" ] && cat "$f" >> '${issues}' ;;
    esac
    prev=$a
  done
  echo "https://github.com/acme/branch-tools/issues/41"
  exit 0
fi
case "$1" in
  --version) echo "gh version 2.98.0 (2026-11-01)"; exit 0 ;;
esac
case "$1 $2" in
  "auth status") echo "github.com"; echo "  ✓ Logged in to github.com account acme-dev (keyring)" ;;
  "issue list"|"search issues") echo "[]" ;;
  "repo view") echo '{"nameWithOwner":"acme/branch-tools","isPrivate":false,"viewerPermission":"WRITE"}' ;;
esac
exit 0
`,
	)
	chmodSync(stub, 0o755)
}
