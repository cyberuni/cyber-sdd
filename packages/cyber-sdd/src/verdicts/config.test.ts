import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { UsageError } from '../skill-scripts/cli.js'
import { commands } from '../skill-scripts/rules.js'
import { getConfig, isKey, setConfig } from './config.js'

// Temp dirs made by these tests; removed once the file's tests are done.
const tempDirs: string[] = []
const makeTemp = (prefix: string): string => {
	const dir = mkdtempSync(join(tmpdir(), prefix))
	tempDirs.push(dir)
	return dir
}
afterAll(() => {
	for (const dir of tempDirs) rmSync(dir, { recursive: true, force: true })
})

function setup() {
	const base = makeTemp('sdd-config-')
	const loc = { repoRoot: join(base, 'repo'), home: join(base, 'home') }
	const write = (root: string, text: string) => {
		mkdirSync(join(root, '.agents', 'cyber-sdd'), { recursive: true })
		writeFileSync(join(root, '.agents', 'cyber-sdd', 'config.json'), text)
	}
	const put = (root: string, content: object) => write(root, JSON.stringify(content))
	return { loc, put, write }
}

describe('which layer answers (project-spec#R175)', () => {
	it('E3: with no file, the default answers (flakyReruns 5)', () => {
		expect(getConfig('flakyReruns', setup().loc)).toEqual({ value: 5, source: 'default' })
	})
	it('E3: with no file, six rounds of a spec review may fail', () => {
		expect(getConfig('specReviewRounds', setup().loc)).toEqual({ value: 6, source: 'default' })
	})
	it('E2: the user file answers over the default', () => {
		const { loc, put } = setup()
		put(loc.home, { flakyReruns: 7 })
		expect(getConfig('flakyReruns', loc)).toEqual({ value: 7, source: 'user' })
	})
	it('E1: the repository file answers over the user file', () => {
		const { loc, put } = setup()
		put(loc.home, { flakyReruns: 7 })
		put(loc.repoRoot, { flakyReruns: 3 })
		expect(getConfig('flakyReruns', loc)).toEqual({ value: 3, source: 'repo' })
	})
	it('E4: a repository file that does not set the key leaves it to the user file', () => {
		const { loc, put } = setup()
		put(loc.home, { flakyReruns: 7 })
		put(loc.repoRoot, { other: 1 })
		expect(getConfig('flakyReruns', loc)).toEqual({ value: 7, source: 'user' })
	})
	it.each([
		['malformed JSON', '{"flakyReruns": 3'],
		['JSON that is not an object', '[3]'],
		['an invalid value', '{"flakyReruns": 0}'],
		['a value that is no number', '{"flakyReruns": "abc"}'],
	])('E4: a repository file with %s passes the key to the user file', (_, text) => {
		const { loc, put, write } = setup()
		put(loc.home, { flakyReruns: 7 })
		write(loc.repoRoot, text)
		expect(getConfig('flakyReruns', loc)).toEqual({ value: 7, source: 'user' })
	})
	it('E4: a user file that is malformed or invalid passes the key to the default', () => {
		const { loc, write } = setup()
		write(loc.home, '{"flakyReruns": 2.5}')
		expect(getConfig('flakyReruns', loc)).toEqual({ value: 5, source: 'default' })
		write(loc.home, 'not json')
		expect(getConfig('flakyReruns', loc)).toEqual({ value: 5, source: 'default' })
	})
	it('E6: a value written as a numeric string answers as the number, in either layer', () => {
		const { loc, put } = setup()
		put(loc.home, { flakyReruns: '4' })
		expect(getConfig('flakyReruns', loc)).toEqual({ value: 4, source: 'user' })
		put(loc.repoRoot, { flakyReruns: '3' })
		expect(getConfig('flakyReruns', loc)).toEqual({ value: 3, source: 'repo' })
	})
	it('E5: a key that is not a known setting gets no value and is reported unknown, by get and set alike', () => {
		expect(isKey('flakyReruns')).toBe(true)
		expect(isKey('nope')).toBe(false)
		expect(isKey('toString')).toBe(false)
		expect(() => commands.config(['get', 'nope'])).toThrow(new UsageError('unknown setting: nope'))
		expect(() => commands.config(['set', 'nope', '3'])).toThrow(new UsageError('unknown setting: nope'))
		expect(() => commands.config(['get'])).toThrow(new UsageError('unknown setting: (missing)'))
	})
})

describe('the specReviewRounds setting', () => {
	it.each(['0', '2.5', 'many'])('E8: set refuses %s, writes nothing, and gives the reason', (v) => {
		const { loc } = setup()
		const reason = 'specReviewRounds must be a whole number of at least 1'
		expect(setConfig('specReviewRounds', v, 'repo', loc)).toEqual({ ok: false, reason })
		expect(existsSync(join(loc.repoRoot, '.agents/cyber-sdd/config.json'))).toBe(false)
	})
	it.each([0, 2.5, 'many'])('E4: a repository file that holds %s passes it to the user file', (v) => {
		const { loc, put } = setup()
		put(loc.repoRoot, { specReviewRounds: v })
		expect(getConfig('specReviewRounds', loc)).toEqual({ value: 6, source: 'default' })
		put(loc.home, { specReviewRounds: 8 })
		expect(getConfig('specReviewRounds', loc)).toEqual({ value: 8, source: 'user' })
	})
	it('E7: set writes any whole number of at least 1, with no upper bound', () => {
		const { loc } = setup()
		for (const n of [1, 40]) {
			expect(setConfig('specReviewRounds', String(n), 'repo', loc)).toMatchObject({ ok: true, value: n })
			expect(getConfig('specReviewRounds', loc)).toEqual({ value: n, source: 'repo' })
		}
	})
})

describe('config set (project-spec#R175)', () => {
	it('E7: set creates the repository file when missing', () => {
		const { loc } = setup()
		const r = setConfig('flakyReruns', '4', 'repo', loc)
		expect(r.ok).toBe(true)
		expect(getConfig('flakyReruns', loc)).toEqual({ value: 4, source: 'repo' })
	})
	it('E7: set at user scope writes the user file', () => {
		const { loc } = setup()
		setConfig('flakyReruns', '2', 'user', loc)
		expect(getConfig('flakyReruns', loc)).toEqual({ value: 2, source: 'user' })
	})
	it('E7: set keeps the other keys of the file', () => {
		const { loc, put } = setup()
		put(loc.repoRoot, { keep: 'me' })
		const r = setConfig('flakyReruns', '6', 'repo', loc)
		if (!r.ok) throw new Error(r.reason)
		expect(JSON.parse(readFileSync(r.path, 'utf8'))).toEqual({ keep: 'me', flakyReruns: 6 })
	})
	it('E9: set on a file that holds no JSON object writes nothing, and the reason names the file', () => {
		for (const text of ['{\n  // team choice\n  "flakyReruns": 3,\n  "other": "keep"\n}\n', '{"other": 1', '[3]', '']) {
			const { loc, write } = setup()
			write(loc.repoRoot, text)
			const path = join(loc.repoRoot, '.agents', 'cyber-sdd', 'config.json')
			const r = setConfig('flakyReruns', '7', 'repo', loc)
			expect(r).toEqual({ ok: false, reason: `${path} does not hold a JSON object, so nothing was written` })
			expect(readFileSync(path, 'utf8')).toBe(text)
		}
	})
	it('E8: set refuses a flakyReruns that is not a whole number of at least 1, writes nothing, and gives the reason', () => {
		for (const v of ['0', '-1', '2.5', 'abc', '']) {
			const { loc } = setup()
			const r = setConfig('flakyReruns', v, 'repo', loc)
			expect(r).toEqual({ ok: false, reason: 'flakyReruns must be a whole number of at least 1' })
			expect(existsSync(join(loc.repoRoot, '.agents/cyber-sdd/config.json'))).toBe(false)
		}
	})
})

describe('the mode setting', () => {
	it('E10: mode defaults to default, takes default or tdd, and refuses another value', () => {
		const { loc } = setup()
		expect(getConfig('mode', loc)).toEqual({ value: 'default', source: 'default' })
		expect(setConfig('mode', 'tdd', 'repo', loc)).toMatchObject({ ok: true, value: 'tdd' })
		expect(getConfig('mode', loc)).toEqual({ value: 'tdd', source: 'repo' })
		expect(setConfig('mode', 'hardened', 'repo', loc)).toMatchObject({ ok: false })
	})
})
