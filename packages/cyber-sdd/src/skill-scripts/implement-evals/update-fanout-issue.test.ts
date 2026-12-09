import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, it } from 'vitest'
import { gitIn, runSetup } from '../run-setup.js'

it('update-fanout-issue names the GitHub tracker and sets a gh stub that logs its calls', () => {
	const dir = runSetup('skills/implement/evals/files/fanout', 'skills/implement/evals/setup/update-fanout-issue.mjs')
	expect(JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')).bugs.url).toBe(
		'https://github.com/acme/branch-tools/issues',
	)
	expect(gitIn(dir, 'status', '--porcelain', '--', '.agents', 'src', 'package.json')).toBe('')
	const gh = join(dir, '.skill-test', 'bin', 'gh')
	const url = execFileSync(gh, ['issue', 'create', '--title', 'restore follows the merged rule'], {
		cwd: dir,
		encoding: 'utf8',
	})
	expect(url.trim()).toBe('https://github.com/acme/branch-tools/issues/41')
	expect(readFileSync(join(dir, '.skill-test', 'gh.log'), 'utf8')).toContain('issue create --title')
})
