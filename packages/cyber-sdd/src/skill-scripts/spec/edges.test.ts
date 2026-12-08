// Edges of spec.spec.md that a subcommand of scripts/rules.mjs decides exactly (parent R214, uncovered-edges E15). Each
// test runs the subcommand's function over the data of the eval case it replaced.
import { cpSync, mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { expect, it } from 'vitest'
import { deprecate } from '../../spec/deprecate.js'
import { parseSide, repair, type Side } from '../../spec/repair.js'

const files = resolve(import.meta.dirname, '../../../skills/spec/evals/controller/files')

/** A copy of one feature's design spec from an eval fixture, so the test edits the copy. */
const copyOf = (fixture: string, feature: string): string => {
	const dir = mkdtempSync(join(tmpdir(), 'spec-edges-'))
	const file = join(dir, 'README.md')
	cpSync(join(files, fixture, '.agents/spec', feature, 'README.md'), file)
	return file
}

/** The front matter lines and the body of a design spec. */
const split = (text: string): { front: string[]; body: string } => {
	const lines = text.split('\n')
	const close = lines[0] === '---' ? lines.indexOf('---', 1) : -1
	return { front: close > 0 ? lines.slice(1, close) : [], body: lines.slice(close + 1).join('\n') }
}

/** The statement lines of the two eval cases that conflicted on R6 and R7 of the archive feature's design spec. */
const conflicts = {
	assumed: [
		'- R6 (assumed, added by an agent 2026-11-20; G1): `archive` runs once a day.',
		'- R7 (assumed, added by an agent 2026-11-28; G1): `archive` runs on every push.',
	],
	induced: [
		'- R6 (induced from src/archive.js trigger, 2026-11-20; G1): `archive` runs once a day.',
		'- R7 (induced from src/archive.js trigger, 2026-11-28; G1): `archive` runs on every push.',
	],
}

/** The state and the date a statement line carries. */
const sideOf = (line: string) =>
	parseSide(/^- \S+ \((\w+)/.exec(line)?.[1] as string, /\d{4}-\d{2}-\d{2}/.exec(line)?.[0])

it('spec E34: a feature not yet marked gets deprecated: true and replaced-by in its front matter, and nothing else', () => {
	const file = copyOf('spec-set', 'prune')
	const before = readFileSync(file, 'utf8')
	expect(split(before).front).toEqual([])
	expect(deprecate(file, 'tidy')).toMatchObject({ action: 'marked', replacedBy: 'tidy' })
	const after = split(readFileSync(file, 'utf8'))
	expect(after.front).toEqual(['deprecated: true', 'replaced-by: tidy'])
	expect(after.body).toBe(before)
})

it('spec E35: with no replacement named, a feature not yet marked gets deprecated: true alone', () => {
	const file = copyOf('spec-set', 'digest')
	const before = readFileSync(file, 'utf8')
	expect(deprecate(file)).toMatchObject({ action: 'marked', replacedBy: null })
	const after = split(readFileSync(file, 'utf8'))
	expect(after.front).toEqual(['deprecated: true'])
	expect(after.body).toBe(before)
})

it('spec E53: of two assumed statements in conflict, the older one changes and the newer wins', () => {
	const [r6, r7] = conflicts.assumed.map(sideOf) as [Side, Side]
	expect(r6).toMatchObject({ state: 'assumed', date: '2026-11-20' })
	expect(r7).toMatchObject({ state: 'assumed', date: '2026-11-28' })
	expect(repair(r6, r7)).toMatchObject({ change: 'a', edge: 'E53' })
	expect(repair(r7, r6)).toMatchObject({ change: 'b', edge: 'E53' })
})

it('spec E74: of two induced statements in conflict, the older induction changes and the newer overrides it', () => {
	const [r6, r7] = conflicts.induced.map(sideOf) as [Side, Side]
	expect(r6).toMatchObject({ state: 'induced', date: '2026-11-20' })
	expect(r7).toMatchObject({ state: 'induced', date: '2026-11-28' })
	expect(repair(r6, r7)).toMatchObject({ change: 'a', edge: 'E74' })
	expect(repair(r7, r6)).toMatchObject({ change: 'b', edge: 'E74' })
})
