import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { oldSettings, reportOldSettings } from './old-settings.js'

let root: string
let home: string
const put = (base: string, path: string) => {
	mkdirSync(dirname(join(base, path)), { recursive: true })
	writeFileSync(join(base, path), 'x\n')
}
const found = () =>
	oldSettings(root, home)
		.map((s) => `${s.path.replace(root, '.').replace(home, '~')} -> ${s.now}`)
		.sort()

beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'old-settings-'))
	home = mkdtempSync(join(tmpdir(), 'old-settings-home-'))
	execFileSync('git', ['init', '-q', root])
})
afterEach(() => {
	rmSync(root, { recursive: true, force: true })
	rmSync(home, { recursive: true, force: true })
})

describe('setting files under an old name', () => {
	it('E1: a repository or user file named for an old setting is reported with its new name', () => {
		put(root, '.agents/references/sdd.oracle.md')
		put(root, '.agents/references/sdd.builder.code.test.md')
		put(root, '.agents/references/sdd.builder.agent.skill.meta.md')
		put(home, '.agents/references/sdd.controllers.md')
		expect(found()).toEqual([
			'./.agents/references/sdd.builder.agent.skill.meta.md -> cyber-sdd.builder.agent.skill.meta.md',
			'./.agents/references/sdd.builder.code.test.md -> cyber-sdd.builder.code.test.md',
			'./.agents/references/sdd.oracle.md -> cyber-sdd.oracle.md',
			'~/.agents/references/sdd.controllers.md -> cyber-sdd.controllers.md',
		])
	})
	it('E2: a project section and a local file are reported too', () => {
		put(root, 'packages/a/.agents/references/sdd.architect.md')
		put(root, '.git/cyber-agentkit/references/sdd.delegation.md')
		expect(found()).toEqual([
			'./.git/cyber-agentkit/references/sdd.delegation.md -> cyber-sdd.delegation.md',
			'./packages/a/.agents/references/sdd.architect.md -> cyber-sdd.architect.md',
		])
	})
	it('E3: a new name, and a name that is no setting, are not reported', () => {
		put(root, '.agents/references/cyber-sdd.oracle.md')
		put(root, '.agents/references/sdd.notes.md')
		put(root, '.agents/references/my-sdd.oracle.md')
		expect(found()).toEqual([])
	})
	it('E4: the report is written as a warning line per file, and no file changes', () => {
		put(root, '.agents/references/sdd.workflows.md')
		const lines: string[] = []
		reportOldSettings(oldSettings(root, home), (l) => lines.push(l))
		expect(lines).toEqual([expect.stringMatching(/sdd\.workflows\.md is not read.*`cyber-sdd\.workflows\.md`/)])
		expect(existsSync(join(root, '.agents/references/sdd.workflows.md'))).toBe(true)
	})
})
