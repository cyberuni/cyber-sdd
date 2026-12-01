import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { getConfig, setConfig } from './config.js'

function setup() {
	const base = mkdtempSync(join(tmpdir(), 'sdd-config-'))
	const loc = { repoRoot: join(base, 'repo'), home: join(base, 'home') }
	const put = (root: string, content: object) => {
		mkdirSync(join(root, '.agents', 'cyber-sdd'), { recursive: true })
		writeFileSync(join(root, '.agents', 'cyber-sdd', 'config.json'), JSON.stringify(content))
	}
	return { loc, put }
}

describe('R175 config precedence', () => {
	it('R175: with no file, the default answers (flakyReruns 5)', () => {
		expect(getConfig('flakyReruns', setup().loc)).toEqual({ value: 5, source: 'default' })
	})
	it('R175: the user file answers over the default', () => {
		const { loc, put } = setup()
		put(loc.home, { flakyReruns: 7 })
		expect(getConfig('flakyReruns', loc)).toEqual({ value: 7, source: 'user' })
	})
	it('R175: the repository file answers over the user file', () => {
		const { loc, put } = setup()
		put(loc.home, { flakyReruns: 7 })
		put(loc.repoRoot, { flakyReruns: 3 })
		expect(getConfig('flakyReruns', loc)).toEqual({ value: 3, source: 'repo' })
	})
	it('R175: a repository file that does not set the key leaves it to the user file', () => {
		const { loc, put } = setup()
		put(loc.home, { flakyReruns: 7 })
		put(loc.repoRoot, { other: 1 })
		expect(getConfig('flakyReruns', loc).source).toBe('user')
	})
})

describe('R175 config set', () => {
	it('R175: set creates the repository file when missing', () => {
		const { loc } = setup()
		const r = setConfig('flakyReruns', '4', 'repo', loc)
		expect(r.ok).toBe(true)
		expect(getConfig('flakyReruns', loc)).toEqual({ value: 4, source: 'repo' })
	})
	it('R175: set at user scope writes the user file', () => {
		const { loc } = setup()
		setConfig('flakyReruns', '2', 'user', loc)
		expect(getConfig('flakyReruns', loc)).toEqual({ value: 2, source: 'user' })
	})
	it('R175: set keeps the other keys of the file', () => {
		const { loc, put } = setup()
		put(loc.repoRoot, { keep: 'me' })
		const r = setConfig('flakyReruns', '6', 'repo', loc)
		if (!r.ok) throw new Error(r.reason)
		expect(JSON.parse(readFileSync(r.path, 'utf8'))).toEqual({ keep: 'me', flakyReruns: 6 })
	})
	it.each(['0', '-1', '2.5', 'abc', ''])('R175: set refuses flakyReruns %j', (v) => {
		const { loc } = setup()
		const r = setConfig('flakyReruns', v, 'repo', loc)
		expect(r.ok).toBe(false)
		expect(getConfig('flakyReruns', loc).source).toBe('default')
	})
})
