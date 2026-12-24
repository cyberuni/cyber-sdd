import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { overlay } from './files.js'
import type { Cite } from './integrity.js'
import {
	compareRegistry,
	idsHeld,
	loadRegistry,
	parseRegistry,
	REGISTRY_FILE,
	type Registry,
	type RegReference,
	registryView,
	type SnapFile,
	type SnapStatement,
	serializeRegistry,
	snapshotFile,
	updateRegistry,
} from './registry.js'

let root: string
beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'registry-'))
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

const A = 'a.md'
const B = 'b.md'
const ref = (item: string, ...resolved: string[]): RegReference => ({ list: 'sdd.from', item, resolved })
/** A statement of the files: valid with the references it resolved, or not valid with the names its text cites. */
const st = (
	id: string,
	o: { refs?: RegReference[]; cites?: string[]; valid?: boolean; removing?: string } = {},
): SnapStatement => ({
	id,
	line: Number(id.replace(/\D/g, '')) + 1,
	valid: o.valid ?? true,
	references: o.valid === false ? [] : (o.refs ?? []),
	cites: o.cites ?? (o.refs ?? []).flatMap((r) => r.resolved),
	...(o.removing !== undefined ? { removing: o.removing } : {}),
})
const file = (statements: SnapStatement[], extra: string[] = []): SnapFile => ({
	statements,
	defined: new Set([...statements.map((s) => s.id), ...extra]),
})
const reg = (files: Registry['files']): Registry => ({ version: 1, files })
const held = (refs: RegReference[] = [], removing?: string | null) => ({
	references: refs,
	...(removing !== undefined ? { removing } : {}),
})

describe('the interim registry of the spec reference graph (spec-integrity#R391, spec-integrity#R394, spec-integrity#R395, spec-integrity#R396, spec-integrity#R405, spec-integrity#R441, spec-integrity#R444)', () => {
	it('E1: a registry serializes in a stable order and reads back as it was', () => {
		const r = reg({
			[B]: { statements: { R10: held(), R2: held([ref('a#R1', `${A}#R1`)], null) }, retired: ['R9', 'R10', 'R3'] },
			[A]: { statements: { R1: held() }, retired: [] },
		})
		const text = serializeRegistry(r)
		expect(text.indexOf(A)).toBeLessThan(text.indexOf(B))
		expect(text.indexOf('"R2"')).toBeLessThan(text.indexOf('"R10"'))
		const back = parseRegistry(text)
		expect(back).toEqual({
			version: 1,
			files: { ...r.files, [B]: { ...r.files[B], retired: ['R3', 'R9', 'R10'] } },
		})
		expect(serializeRegistry(back as Registry)).toBe(text)
	})
	it('E2: a text or file that is no registry is not read, with its reason, and a project with none has none', () => {
		for (const bad of [
			'{',
			'[]',
			'{"version":2,"files":{}}',
			'{"version":1,"files":{"a":{"statements":{"R1":{"references":[{"list":"x"}]}},"retired":[]}}}',
		])
			expect(typeof parseRegistry(bad), bad).toBe('string')
		expect(loadRegistry(root)).toMatchObject({ state: 'none' })
		const path = join(root, REGISTRY_FILE)
		mkdirSync(dirname(path), { recursive: true })
		writeFileSync(path, '{ nope')
		expect(loadRegistry(root)).toMatchObject({ state: 'corrupt', why: expect.stringContaining('not JSON') })
		writeFileSync(path, serializeRegistry(reg({})))
		expect(loadRegistry(root)).toMatchObject({ state: 'ok', registry: { version: 1, files: {} } })
	})
	it('E3: with no registry, the first update creates it from the valid statements, the removed IDs retired', () => {
		const snap = new Map([
			[A, file([st('R1'), st('R2', { refs: [ref('R1', `${A}#R1`)] }), st('R3', { valid: false, cites: [`${A}#R9`] })])],
		])
		const r = updateRegistry(undefined, snap, (f) => (f === A ? ['R1', 'R2', 'R3', 'R4', 'R5'] : []))
		expect(Object.keys(r.files[A]?.statements ?? {})).toEqual(['R1', 'R2'])
		expect(r.files[A]?.statements.R2).toEqual(held([ref('R1', `${A}#R1`)]))
		expect(r.files[A]?.retired).toEqual(['R4', 'R5'])
	})
	it('E4: a valid statement is written, one that is not valid keeps its previous value or stays absent', () => {
		const previous = reg({ [A]: { statements: { R1: held(), R2: held([ref('R1', `${A}#R1`)]) }, retired: [] } })
		const snap = new Map([
			[
				A,
				file([
					st('R1', { removing: 'later' }),
					st('R2', { valid: false, cites: [`${A}#R7`] }),
					st('R3', { valid: false, cites: [`${A}#R8`] }),
					st('R4', { refs: [ref('R1', `${A}#R1`)] }),
				]),
			],
		])
		const r = updateRegistry(previous, snap)
		expect(r.files[A]?.statements.R1).toEqual(held([], 'later'))
		expect(r.files[A]?.statements.R2).toEqual(held([ref('R1', `${A}#R1`)]))
		expect(r.files[A]?.statements.R3).toBeUndefined()
		expect(r.files[A]?.statements.R4).toEqual(held([ref('R1', `${A}#R1`)]))
	})
	it('E5: a statement gone from the files that nothing cites is dropped and its ID retired, a gone file too', () => {
		const previous = reg({
			[A]: { statements: { R1: held(), R2: held() }, retired: ['R0'] },
			[B]: { statements: { E1: held() }, retired: [] },
		})
		const r = updateRegistry(previous, new Map([[A, file([st('R1')])]]))
		expect(r.files[A]).toEqual({ statements: { R1: held() }, retired: ['R0', 'R2'] })
		expect(r.files[B]).toEqual({ statements: {}, retired: ['E1'] })
	})
	it('E6: a gone statement a statement of the files still cites is kept marked, with no reason, and not retired', () => {
		const previous = reg({ [A]: { statements: { R1: held(), R2: held([ref('R1', `${A}#R1`)]) }, retired: [] } })
		// R1 is gone; R2 of the files still cites it by its text, and is not valid for it.
		const byText = updateRegistry(previous, new Map([[A, file([st('R2', { valid: false, cites: [`${A}#R1`] })])]]))
		expect(byText.files[A]?.statements.R1).toEqual(held([], null))
		expect(byText.files[A]?.retired).toEqual([])
		// A reason the registry held is kept.
		const reasoned = reg({ [A]: { statements: { R1: held([], 'because'), R2: held() }, retired: [] } })
		const kept = updateRegistry(reasoned, new Map([[A, file([st('R2', { valid: false, cites: [`${A}#R1`] })])]]))
		expect(kept.files[A]?.statements.R1).toEqual(held([], 'because'))
	})
	it('E7: a statement the registry keeps marked is retired once no statement of the files cites it', () => {
		const previous = reg({ [A]: { statements: { R1: held([], null), R2: held() }, retired: [] } })
		const r = updateRegistry(previous, new Map([[A, file([st('R2')])]]))
		expect(r.files[A]).toEqual({ statements: { R2: held() }, retired: ['R1'] })
		const still = updateRegistry(previous, new Map([[A, file([st('R2', { valid: false, cites: [`${A}#R1`] })])]]))
		expect(still.files[A]?.statements.R1).toEqual(held([], null))
	})
	it('E8: statements gone from the files that cite each other are retired together, in any order', () => {
		const a = { references: [ref('R2', `${A}#R2`)] }
		const b = { references: [ref('R1', `${A}#R1`)] }
		const orders = [
			{ R1: a, R2: b, R3: held() },
			{ R3: held(), R2: b, R1: a },
		]
		for (const statements of orders) {
			const r = updateRegistry(reg({ [A]: { statements, retired: [] } }), new Map([[A, file([st('R3')])]]))
			expect(r.files[A]?.statements).toEqual({ R3: held() })
			expect(r.files[A]?.retired.sort()).toEqual(['R1', 'R2'])
		}
		// A statement kept by its previous value counts as a citer: R3 is not valid and the registry held it citing R1.
		const prev = reg({ [A]: { statements: { R1: held(), R3: held([ref('R1', `${A}#R1`)]) }, retired: [] } })
		const r = updateRegistry(prev, new Map([[A, file([st('R3', { valid: false, cites: [`${A}#R5`] })])]]))
		expect(r.files[A]?.statements.R1).toEqual(held([], null))
	})
	it('E9: a statement that cites itself is not valid, and one with no reference is', () => {
		const cite = (line: number, id: string, covers: { file: string; id: string }[]): Cite => ({
			statement: id,
			id,
			line,
			list: 'sdd.from',
			item: 'R1',
			resolution: { ok: true, covers },
		})
		const at = join(root, A)
		const snap = snapshotFile(
			at,
			[cite(2, 'R1', [{ file: at, id: 'R1' }]), cite(4, 'R2', [{ file: at, id: 'R1' }])],
			[
				{ id: 'R1', line: 2 },
				{ id: 'R2', line: 4 },
				{ id: 'R3', line: 6 },
			],
			new Set(['R1', 'R2', 'R3']),
			() => A,
			() => [],
		)
		expect(snap.statements.map((s) => [s.id, s.valid])).toEqual([
			['R1', false],
			['R2', true],
			['R3', true],
		])
	})
	it('E10: the IDs a file has used are those the registry holds for it, in use and retired', () => {
		const r = reg({ [A]: { statements: { R10: held(), R2: held() }, retired: ['R9', 'R1', 'R9'] } })
		expect(idsHeld(r, A)).toEqual({ inUse: ['R2', 'R10'], retired: ['R1', 'R9'] })
		expect(idsHeld(r, B)).toEqual({ inUse: [], retired: [] })
	})
	it('E11: the comparison lists each difference with its file, line, and held value, and proposes no fix', () => {
		const r = reg({
			[A]: {
				statements: { R1: held(), R2: held([ref('R1', `${A}#R1`)]), R4: held(), R5: held([], null), R6: held([], 'x') },
				retired: [],
			},
		})
		const snap = new Map([
			[
				A,
				file(
					[
						st('R1'),
						st('R2', { refs: [ref('R1', `${A}#R1`)] }),
						st('R3'),
						st('R7', { valid: false, cites: [`${A}#R9`] }),
					],
					['R6'],
				),
			],
		])
		expect(compareRegistry(r, snap).map((d) => [d.id, d.kind, d.line])).toEqual([
			['R3', 'new', 4],
			['R4', 'gone', undefined],
		])
		expect(compareRegistry(r, snap)[1]?.held).toEqual(held())
		const changed = reg({ [A]: { statements: { R1: held([ref('R2', `${A}#R2`)]) }, retired: [] } })
		const [d] = compareRegistry(changed, new Map([[A, file([st('R1', { removing: 'now' })])]]))
		expect(d).toMatchObject({ id: 'R1', kind: 'changed', line: 2, held: held([ref('R2', `${A}#R2`)]) })
		expect(d?.message).toContain('the registry held')
		expect(
			compareRegistry(
				r,
				new Map([
					[
						A,
						file([st('R1'), st('R2', { refs: [ref('R1', `${A}#R1`)] }), st('R4'), st('R6', { removing: 'x' })], ['R5']),
					],
				]),
			),
		).toEqual([])
	})
	it('E12: the registry view tells a removed statement, retired or kept though gone, and what it held', () => {
		const r = reg({
			[A]: { statements: { R1: held([ref('R9', `${A}#R9`)]), R2: held([], null), R3: held() }, retired: ['R8'] },
		})
		const view = registryView(root, r, new Map([[A, new Set(['R1', 'R3'])]]))
		const at = join(root, A)
		expect(view.removed(at, 'R8')).toBe(true)
		expect(view.removed(at, 'R2')).toBe(true)
		expect(view.removed(at, 'R3')).toBe(false)
		expect(view.removed(at, 'R77')).toBe(false)
		expect(view.removed(join(root, B), 'R8')).toBe(false)
		expect(view.held(at, 'R1', 'sdd.from', 'R9')).toEqual([`${A}#R9`])
		expect(view.held(at, 'R1', 'sdd.serves', 'R9')).toBeUndefined()
		expect(view.held(at, 'R4', 'sdd.from', 'R9')).toBeUndefined()
	})
	it('E13: the registry is read through the file reader it is given, so the registry an edit set leaves reads as it would once written', () => {
		const at = join(root, REGISTRY_FILE)
		const text = serializeRegistry({ version: 1, files: { [A]: { statements: {}, retired: ['R2'] } } })
		expect(loadRegistry(root).state).toBe('none')
		expect(loadRegistry(root, overlay(new Map([[at, text]])))).toMatchObject({ state: 'ok' })
		expect(loadRegistry(root, overlay(new Map([[at, '{ no']])))).toMatchObject({ state: 'corrupt' })
	})
})
