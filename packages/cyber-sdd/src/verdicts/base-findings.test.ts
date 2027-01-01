import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { type PieceFinding, splitFindings } from './base-findings.js'
import { passesGate } from './verdicts.js'

const dir = mkdtempSync(join(tmpdir(), 'base-findings-'))
afterAll(() => rmSync(dir, { recursive: true, force: true }))

const file = 'skills/develop/SKILL.md'
const finding = (check: string, extra: Partial<PieceFinding> = {}): PieceFinding => ({ check, file, ...extra })
const old = [finding('SHP-20'), finding('TRG-10', { line: 3 })]

describe('base-findings.spec.md', () => {
	it('E1: a finding the base has is already there, on whatever line, and blocks nothing', () => {
		const result = splitFindings([finding('SHP-20', { line: 40 }), finding('TRG-10', { line: 4 })], old)
		expect(result).toMatchObject({ added: [], verdict: 'known-failing' })
		expect(result.already.map((f) => f.check)).toEqual(['SHP-20', 'TRG-10'])
		expect(result.reason).toBe(`already failing at the change's base: SHP-20 ${file}, TRG-10 ${file}`)
	})
	it('E2: a finding the base does not have is added, and the piece is strained', () => {
		const result = splitFindings([...old, finding('SHP-26')], old)
		expect(result.added).toEqual([finding('SHP-26')])
		expect(result.verdict).toBe('strained')
		expect(splitFindings([finding('SHP-20', { file: 'skills/mr/SKILL.md' })], old).verdict).toBe('strained')
	})
	it('E3: one finding at the base covers one now, and a subject keeps two findings of a check apart', () => {
		expect(splitFindings([finding('SHP-20'), finding('SHP-20')], old).added).toHaveLength(1)
		const named = (subject: string) => finding('SHP-2', { subject })
		expect(splitFindings([named('gone.md')], [named('old.md')]).added).toHaveLength(1)
		expect(splitFindings([named('old.md')], [named('old.md')]).added).toEqual([])
	})
	it('E4: with no base every finding is the change own, and a piece with no finding holds', () => {
		expect(splitFindings(old, undefined)).toMatchObject({ added: old, already: [], verdict: 'strained' })
		expect(splitFindings([], old)).toEqual({ added: [], already: [], verdict: 'holds' })
	})
	it('E5: the command reads both lists, and a list that does not read is a usage error', () => {
		const script = resolve(import.meta.dirname, '../../skills/code-controller/scripts/rules.mjs')
		const put = (name: string, value: unknown) => {
			writeFileSync(join(dir, name), JSON.stringify(value))
			return join(dir, name)
		}
		const run = (...args: string[]) =>
			spawnSync(process.execPath, [script, 'split-findings', ...args], { encoding: 'utf8' })
		const now = put('now.json', [...old, finding('SHP-26')])
		const ran = run('--now', now, '--base', put('base.json', old))
		expect(ran.status).toBe(0)
		expect(JSON.parse(ran.stdout)).toMatchObject({ verdict: 'strained', added: [{ check: 'SHP-26' }] })
		expect(run('--now', now).status).toBe(2)
		expect(run('--now', put('bad.json', [{ check: 'SHP-1' }]), '--base', 'none').status).toBe(2)
		expect(run('--now', join(dir, 'missing.json'), '--base', 'none').status).toBe(2)
	})

	it('code-controller E164: a check failure the base had does not block, and one the change adds does', () => {
		expect(passesGate(splitFindings(old, old).verdict)).toBe(true)
		expect(passesGate(splitFindings([...old, finding('SHP-26')], old).verdict)).toBe(false)
	})
})
