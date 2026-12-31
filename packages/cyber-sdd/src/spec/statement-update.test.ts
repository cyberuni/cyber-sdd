import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { checkProject } from './project.js'
import { REGISTRY_FILE } from './registry.js'
import { showStatement } from './show.js'
import { removeStatement } from './statement-remove.js'
import { type UpdateInput, updateStatement, updateStatements } from './statement-update.js'

let root: string
const at = (path: string) => join(root, path)
const put = (path: string, text: string) => {
	mkdirSync(dirname(at(path)), { recursive: true })
	writeFileSync(at(path), text)
}
const get = (path: string) => readFileSync(at(path), 'utf8')
const stmt = (id: string, ann = '', state = 'decided') =>
	`- **${id}** (${state}) text of ${id}.\n  <!-- ail${ann === '' ? '' : ` ${ann}`} -->\n`
const spec = (records: string, ...items: string[]) =>
	`---\nmetadata:\n  ail: "0.1"\n${records}---\n\n# T\n\n## Requirements\n\n${items.join('')}\n## Notes\n\nplain.\n`
const IMP = '  ail.imports.spec: ../.agents/spec/README.md\n'
const DESIGN = '.agents/spec/README.md'
const FN = 'src/a.spec.md'
const RECORD = '.agents/spec/changes.md'
const noHistory = () => []
const markFile = (text: string) => text.replace('  ail: "0.1"\n', '  ail: "0.1"\n  sdd:\n    removing: "gone soon"\n')
const maybe = (path: string) => (existsSync(at(path)) ? get(path) : null)
const snapshot = () => ({
	design: get(DESIGN),
	fn: get(FN),
	registry: maybe(REGISTRY_FILE),
	record: maybe(RECORD),
})
/** The spec of most tests: R4 carries `from: R1, R2`, `sdd.serves: R3`. */
const base = () =>
	put(
		DESIGN,
		spec(
			'',
			stmt('R1'),
			stmt('R2'),
			stmt('R3'),
			stmt('R4', 'from: R1, R2; sdd.serves: R3', 'derived'),
			stmt('R5', 'from: R4', 'derived'),
			stmt('R6'),
		),
	)
/** The answer for every settled statement of the fixture, given in the tests of other rules than E49 to E52. */
const stillTrue = ['R1', 'R2', 'R3', 'R6'].map((id) => `${DESIGN}#${id}`)
const run = (input: Partial<UpdateInput>, statement = 'R4') =>
	updateStatement(root, { statement, cwd: root, stillTrue, ...input }, { history: noHistory })
/** The annotation under the line of a statement, whose ID is bold or bare, or undefined. */
const ann = (id: string, file = DESIGN) => {
	const lines = get(file).split('\n')
	const at = lines.findIndex((l) =>
		new RegExp(`^\\s*- (?:\\*\\*${id.replace('.', '\\.')}\\*\\*|${id.replace('.', '\\.')}) \\(`).test(l),
	)
	return at < 0 ? undefined : /<!--[\s\S]*?-->/.exec(lines[at + 1] ?? '')?.[0]
}
/** A decision of the Council, which a change of a settled statement needs; each call takes its own. */
const DECIDED = (n = 1) => [`Council 2026-01-0${n}`]
/** Makes a fixture's decided statement an assumed one, for a test that has no decision to give. */
const unsettle = (file: string, id: string) =>
	put(file, get(file).replace(`**${id}** (decided)`, `**${id}** (assumed)`))
type Refusal = Extract<ReturnType<typeof run>, { updated: false }>
/** Asserts a refusal that changed no file. */
const refused = (input: Partial<UpdateInput>, statement = 'R4'): Refusal => {
	const before = snapshot()
	const r = run(input, statement)
	expect(snapshot()).toEqual(before)
	expect(r.updated).toBe(false)
	return r as Refusal
}

beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'statement-update-'))
	put('package.json', '{}\n')
	base()
	put(FN, spec(IMP, stmt('E1', 'from: spec#R1')))
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

describe('update a statement through the spec reference graph (spec-integrity#UC20)', () => {
	it('E1: new text and a new state are written, the annotation is kept, and the record entry holds the record text as it is', () => {
		const r = run({ text: 'new words.', state: 'approved', record: 'Council said so.', addDecidedBy: DECIDED(1) })
		expect(r).toMatchObject({ updated: true, id: 'R4', file: DESIGN, record: RECORD, registry: 'created' })
		expect(get(DESIGN)).toContain(
			'- **R4** (approved) new words.\n  <!-- ail from: R1, R2; sdd.decided-by: Council 2026-01-01; sdd.serves: R3 -->\n- **R5**',
		)
		expect(get(RECORD)).toMatch(/## R4\n\nCouncil said so\.\n$/)
		expect(checkProject(root).failures).toEqual([])
		// a second update adds a paragraph to the same entry
		run({ text: 'again.', addDecidedBy: DECIDED(2) })
		expect(get(RECORD)).toMatch(/## R4\n\n.*\n\nUpdated through the command: text[^\n]*\.\n$/)
		expect(get(RECORD).match(/## R4/g)).toHaveLength(1)
	})
	it('E1: the record of an architecture.md is its own, apart from the entry of the same ID of the README.md beside it (record.spec.md E1)', () => {
		put('.agents/spec/architecture.md', spec('', stmt('R4')))
		run({ text: 'new words.', record: 'Of the spec.' }, `${DESIGN}#R4`)
		const r = run(
			{ text: 'other words.', record: 'Of the architecture.', addDecidedBy: DECIDED() },
			'.agents/spec/architecture.md#R4',
		)
		expect(r).toMatchObject({ updated: true, record: '.agents/spec/architecture.changes.md' })
		expect(get('.agents/spec/architecture.changes.md')).toMatch(/## R4\n\nOf the architecture\.\n$/)
		expect(get(RECORD)).not.toContain('Of the architecture.')
	})
	it('E36: a change of references or of the why alone adds no record paragraph, and a record text given with it is the paragraph', () => {
		expect(run({ addFrom: ['R6'] })).toMatchObject({ updated: true, changes: ['added sdd.from R6'] })
		run({ why: 'because.' })
		expect(maybe(RECORD)).toBeNull()
		run({ removeFrom: ['R6'], record: 'R6 no longer grounds it.' })
		expect(get(RECORD)).toMatch(/## R4\n\nR6 no longer grounds it\.\n$/)
	})
	it('E2: a state change that leaves the statement with no source is refused as a broken form, and nothing is judged about who may change it', () => {
		// a settled statement is changed on a decision of the Council
		expect(run({ state: 'tentative', addDecidedBy: DECIDED(1) }, 'R1')).toMatchObject({ updated: true })
		expect(get(DESIGN)).toContain('- **R1** (tentative) text of R1.')
		unsettle(DESIGN, 'R6')
		const r = refused({ state: 'derived' }, 'R6')
		expect(r).toMatchObject({ reason: 'form' })
		expect(r.message).toContain('derived and names no source')
	})
	it('E47: the words or the state of a settled statement change only on a decision of the Council', () => {
		const before = get(DESIGN)
		for (const state of ['approved', 'decided', 'accepted']) {
			put(DESIGN, before.replace('**R6** (decided)', `**R6** (${state})`))
			const held = get(DESIGN)
			for (const input of [{ text: 'other words.' }, { state: 'assumed' }]) {
				const r = refused(input, 'R6')
				expect(r.reason).toBe('settled')
				expect(r.message).toContain(`is ${state}`)
				expect(r.message).toContain('--add-decided-by')
			}
			expect(get(DESIGN)).toBe(held)
		}
		// an unsettled statement is not made settled either
		put(DESIGN, before)
		expect(refused({ state: 'decided' }, 'R4').reason).toBe('settled')
		expect(run({ addFrom: ['R6'] }, 'R1')).toMatchObject({ updated: true })
		expect(run({ text: 'other words.', addDecidedBy: DECIDED() }, 'R6')).toMatchObject({ updated: true })
		// the decision it already carries names the Council again
		expect(run({ text: 'other words still.', addDecidedBy: DECIDED() }, 'R6')).toMatchObject({ updated: true })
		expect(refused({ addDecidedBy: DECIDED() }, 'R6').reason).toBe('already-carried')
	})
	describe('new words of a statement that rests on a settled one (spec-integrity#UC20.20)', () => {
		const words = { text: 'new words.', stillTrue: undefined }
		const settled = (input: Partial<UpdateInput> = {}, statement = 'R4') => {
			const r = refused({ ...words, ...input }, statement)
			expect(r.reason).toBe('settled-source')
			return r.message
		}
		/** The IDs whose text a refusal shows, in its order. */
		const shown = (message: string) => [...message.matchAll(/text of (\w+)\./g)].map(([, id]) => id)
		const flags = (message: string) => [...message.matchAll(/--still-true '([^']+)'/g)].map(([, a]) => a as string)

		it('E49: they are refused until the caller answers for each, and nothing else asks (spec-integrity#R563)', () => {
			const message = settled()
			expect(message).toContain(`${DESIGN}#R4 rests on what the Council decided, so nothing was written`)
			expect(message).toContain(`${DESIGN}#R1 (decided): text of R1. | ${DESIGN}#R2 (decided): text of R2.`)
			expect(message).toContain('leave it, this one, and those between them as they are, and ask the Council')
			expect(flags(message)).toEqual([`${DESIGN}#R1`, `${DESIGN}#R2`])
			// a draft has no code yet, so a question about the code alone would have no true answer
			expect(message).toContain(
				'When the new words say what the code now does: does the code still do all that each one says?',
			)
			expect(message).toContain('When they do not: do they agree with each one?')
			expect(message).toContain('only the new words are at fault, choose others')
			expect(shown(settled({ stillTrue: [`${DESIGN}#R1`] }))).toEqual(['R2'])
			// a bare ID could name a statement of another spec
			expect(shown(settled({ stillTrue: ['R1', 'R2'] }))).toEqual(['R1', 'R2'])
			// a source that the same change adds counts, by an ID, a key, or a path
			expect(shown(settled({ addFrom: ['R6'], stillTrue: [`${DESIGN}#R1`] }))).toEqual(['R2', 'R6'])
			const design = get(FN)
			unsettle(FN, 'E1')
			for (const source of ['spec#R6', '../.agents/spec/README.md#R6'])
				expect(shown(settled({ addFrom: [source] }, `${FN}#E1`))).toContain('R6')
			put(FN, design)
			expect(run({ record: 'Only the record.', stillTrue: undefined })).toMatchObject({ updated: true })
			expect(run({ state: 'assumed', why: 'because.', stillTrue: undefined })).toMatchObject({ updated: true })
			expect(run({ removeFrom: ['R2'], stillTrue: undefined })).toMatchObject({ updated: true })
			expect(run({ ...words, stillTrue: [`${DESIGN}#R1`] })).toMatchObject({ updated: true })
			// the Council's own words answer for themselves
			expect(
				run({ text: 'its words.', state: 'decided', addDecidedBy: DECIDED(), stillTrue: undefined }),
			).toMatchObject({
				updated: true,
			})
		})
		it('E50: the sources are followed up through unsettled ones to the first settled one, each shown once (spec-integrity#R563)', () => {
			put(
				DESIGN,
				spec(
					'',
					stmt('R1'),
					stmt('R2', 'from: R1'),
					stmt('R3', 'from: R2, R5', 'derived'),
					stmt('R4', 'from: R3, R2', 'derived'),
					stmt('R5', 'from: R4', 'assumed'),
				),
			)
			put(FN, spec(IMP, stmt('E1', 'from: spec#R3', 'derived')))
			expect(shown(settled())).toEqual(['R2'])
			const message = settled({}, `${FN}#E1`)
			expect(message).toContain(`${DESIGN}#R2 (decided, through ${DESIGN}#R3): text of R2.`)
			expect(shown(message)).toEqual(['R2'])
		})
		it('E51: three are shown at a time, and the next call shows the next (spec-integrity#R563)', () => {
			const ids = ['R10', 'R11', 'R12', 'R13', 'R14', 'R15', 'R16']
			put(DESIGN, spec('', ...ids.map((id) => stmt(id)), stmt('R4', 'from: R10..R16', 'derived')))
			const calls = []
			let answered: string[] = []
			for (const left of [4, 1, undefined]) {
				const message = settled({ stillTrue: answered })
				calls.push(shown(message))
				expect(/the next of (\d+) more/.exec(message)?.[1]).toBe(left?.toString())
				answered = flags(message)
			}
			expect(calls).toEqual([ids.slice(0, 3), ids.slice(3, 6), ids.slice(6)])
			expect(run({ ...words, stillTrue: answered })).toMatchObject({ updated: true })
		})
		it('E52: one with no source rests on what its text names, and one with a source does not (spec-integrity#R563)', () => {
			const named = (id: string, ann: string) =>
				stmt(id, ann, 'assumed').replace(`text of ${id}.`, 'as R2 (R99, other#R1) says.')
			put(DESIGN, spec('', stmt('R1'), stmt('R2'), named('R3', ''), named('R4', 'from: R1')))
			expect(shown(settled({}, 'R3'))).toEqual(['R2'])
			expect(shown(settled({}, 'R4'))).toEqual(['R1'])
			// a range names each of its IDs, and a statement on the way is read the same
			put(
				DESIGN,
				spec(
					'',
					...['R1', 'R2', 'R3'].map((id) => stmt(id)),
					stmt('R4', '', 'assumed').replace('text of R4.', 'as R1..R3 say.'),
					stmt('R5', 'from: R4', 'derived'),
				),
			)
			expect(shown(settled({}, 'R4'))).toEqual(['R1', 'R2', 'R3'])
			expect(settled({}, 'R5')).toContain(`${DESIGN}#R1 (decided, through ${DESIGN}#R4): text of R1.`)
		})
	})
	it('E3: the ID is kept, so a statement that cites it is untouched and still resolves', () => {
		const before = get(DESIGN)
		expect(run({ text: 'changed.' })).toMatchObject({ updated: true })
		expect(ann('R5')).toBe('<!-- ail from: R4 -->')
		expect(
			get(DESIGN)
				.split('\n')
				.filter((l, i) => l !== before.split('\n')[i]),
		).toEqual(['- **R4** (derived) changed.'])
		expect(checkProject(root).failures).toEqual([])
		expect(get(FN)).toContain('from: spec#R1')
	})
	it('E4: a reference is added in the form spec-integrity#R472 gives and goes where spec-integrity#R482 says, the annotation and record agreeing', () => {
		put(FN, spec(IMP, stmt('E1', 'from: spec#R1; sdd.serves: spec#R3'), stmt('E2', 'from: spec#R1, E1')))
		// a bare ID goes to the end of the list
		expect(run({ addFrom: ['R6'] })).toMatchObject({ updated: true, changes: ['added sdd.from R6'] })
		expect(ann('R4')).toBe('<!-- ail from: R1, R2, R6; sdd.serves: R3 -->')
		expect(maybe(RECORD)).toBeNull()
		// an item of another file goes through its key, joining the group of that key (R482)
		expect(run({ addFrom: ['spec#R6'] }, 'E1').updated).toBe(true)
		expect(ann('E1', FN)).toBe('<!-- ail from: spec#{R1, R6}; sdd.serves: spec#R3 -->')
		expect(run({ addFrom: ['spec#{R2, R3}'] }, 'E2').updated).toBe(true)
		expect(ann('E2', FN)).toBe('<!-- ail from: spec#{R1, R2, R3}, E1 -->')
		expect(checkProject(root).failures).toEqual([])
	})
	it('E5: a path to another file is written through its key, an entry added when none is declared', () => {
		put(FN, spec('', stmt('E1')))
		const r = run({ addFrom: ['../../src/a.spec.md#E1'] })
		expect(r).toMatchObject({
			updated: true,
			entries: [{ record: 'imports', key: 'a', reference: '../../src/a.spec.md' }],
		})
		expect(get(DESIGN)).toContain('  ail.imports.a: ../../src/a.spec.md\n---')
		expect(ann('R4')).toBe('<!-- ail from: R1, R2, a#E1; sdd.serves: R3 -->')
		expect(maybe(RECORD)).toBeNull()
		expect(run({ addServes: ['../../src/a.spec.md#E1'] }, 'R5')).toMatchObject({ updated: true, entries: [] })
		expect(checkProject(root).failures).toEqual([])
	})
	it('E5: a key derived for an entry that equals one the file holds refuses, the entries named, and writes nothing (spec-integrity#R498)', () => {
		put(DESIGN, get(DESIGN).replace('  ail: "0.1"\n', '  ail: "0.1"\n  ail.imports.a: ./other.spec.md\n'))
		const before = get(DESIGN)
		const r = refused({ addFrom: ['../../src/a.spec.md#E1'] })
		expect(r.reason).toBe('key-collision')
		expect(r.message).toContain('R498')
		expect(r.message).not.toContain('a-2')
		expect(get(DESIGN)).toBe(before)
	})
	it('E6: a reference that does not resolve, or names the statement itself, is refused and named', () => {
		const dangling = refused({ addFrom: ['R99'] })
		expect(dangling).toMatchObject({ reason: 'reference' })
		expect(dangling.message).toContain('R99')
		const self = refused({ addServes: ['R4'] })
		expect(self).toMatchObject({ reason: 'reference', item: 'R4' })
		expect(self.message).toContain('names the statement itself')
		const viaPath = refused({ addFrom: ['./README.md#R4'] })
		expect(viaPath).toMatchObject({ reason: 'reference' })
		const range = refused({ addFrom: ['R3..R5'] })
		expect(range.reason).toBe('reference')
		expect(refused({ addFrom: ['nokey#R1'] }).reason).toBe('reference')
	})
	it('E7: a reference the statement carries is removed, from its group when a group holds it, and every other item stays', () => {
		put(FN, spec(IMP, stmt('E1', 'from: spec#{R1, R2, R3}, R9'), stmt('E9')))
		expect(run({ removeFrom: ['spec#R2'] }, 'E1')).toMatchObject({
			updated: true,
			changes: ['removed sdd.from spec#R2'],
		})
		expect(ann('E1', FN)).toBe('<!-- ail from: spec#{R1, R3}, R9 -->')
		// a group left with one member loses its braces
		run({ removeFrom: ['spec#R3'] }, 'E1')
		expect(ann('E1', FN)).toBe('<!-- ail from: spec#R1, R9 -->')
		// the form the agent names it in does not matter: a path names the same file (R374)
		run({ removeFrom: ['../.agents/spec/README.md#R1'] }, 'E1')
		expect(ann('E1', FN)).toBe('<!-- ail from: R9 -->')
		expect(maybe('src/a.changes.md')).toBeNull()
		expect(run({ removeFrom: ['R1', 'R2'], addFrom: ['R6'] })).toMatchObject({ updated: true })
		expect(ann('R4')).toBe('<!-- ail from: R6; sdd.serves: R3 -->')
	})
	it('E8: a range is removed as the same range, a hyphen range read as its .. form first', () => {
		put(DESIGN, spec('', stmt('R1'), stmt('R2'), stmt('R3'), stmt('R4', 'from: R1..R3, R6'), stmt('R6')))
		expect(run({ removeFrom: ['R1-R3'] })).toMatchObject({ updated: true })
		expect(ann('R4')).toBe('<!-- ail from: R6 -->')
	})
	it('E27: an item the list carries as written that no other form reads is removed when the given text equals it exactly', () => {
		// read from the citing file the path names no file, so reading it on its own would refuse it; written exactly, it is removed
		put(DESIGN, spec('', stmt('R1'), stmt('R4', 'from: ../../docs/gone.md, R1', 'derived')))
		expect(run({ removeFrom: ['../../docs/gone.md'] })).toMatchObject({ updated: true })
		expect(ann('R4')).toBe('<!-- ail from: R1 -->')
		// a text that is not the item as written, or another list's, is not carried
		put(DESIGN, spec('', stmt('R1'), stmt('R4', 'from: ../../docs/gone.md, R1', 'derived')))
		expect(refused({ removeFrom: ['../docs/gone.md'] }).reason).toBe('not-carried')
		expect(refused({ removeServes: ['../../docs/gone.md'] }).reason).toBe('not-carried')
	})
	it('E9: removing a reference the statement does not carry says so and changes nothing', () => {
		const r = refused({ removeFrom: ['R6'] })
		expect(r).toMatchObject({ reason: 'not-carried', item: 'R6' })
		expect(r.message).toContain('does not carry R6')
		// the list of another kind does not carry it either
		expect(refused({ removeServes: ['R1'] }).reason).toBe('not-carried')
		// a range the list does not carry as written, and no range covers
		expect(refused({ removeFrom: ['R1..R2'] }).reason).toBe('not-carried')
		put(FN, spec(IMP, stmt('E1', 'from: spec#{R1, R2}')))
		expect(refused({ removeFrom: ['spec#R3'] }, 'E1').reason).toBe('not-carried')
	})
	it('E10: removing part of a range, even when the list also holds the ID, is refused and the range named', () => {
		put(DESIGN, spec('', stmt('R1'), stmt('R2'), stmt('R3'), stmt('R4', 'from: R1..R5, R3'), stmt('R5'), stmt('R6')))
		for (const part of ['R3', 'R2..R3', 'R2-R3', 'R1..R9']) {
			const r = refused({ removeFrom: [part] })
			expect(r).toMatchObject({ reason: 'partial-range', item: 'R1..R5' })
			expect(r.message).toContain('R1..R5')
		}
		// the range as written is removed, and the ID the list holds on its own stays
		expect(run({ removeFrom: ['R1-R5'] })).toMatchObject({ updated: true })
		expect(ann('R4')).toBe('<!-- ail from: R3 -->')
	})
	it('E11: adding a reference the statement carries says so and changes nothing, in any form and a hyphen range read as ..', () => {
		const same = refused({ addFrom: ['R1'] })
		expect(same).toMatchObject({ reason: 'already-carried', item: 'R1' })
		expect(same.message).toContain('already carries R1')
		put(DESIGN, spec('', stmt('R1'), stmt('R2'), stmt('R3'), stmt('R4', 'from: R1..R3, R6'), stmt('R5'), stmt('R6')))
		expect(refused({ addFrom: ['R1-R3'] })).toMatchObject({ reason: 'already-carried', item: 'R1..R3' })
		put(FN, spec(IMP, stmt('E1', 'from: spec#{R1, R2}')))
		expect(refused({ addFrom: ['spec#R2'] }, 'E1').reason).toBe('already-carried')
		// a path that names the same file as the key the list uses
		expect(refused({ addFrom: ['../.agents/spec/README.md#R1'] }, 'E1').reason).toBe('already-carried')
	})
	it('E12: adding a reference that covers a statement the list already covers, without being it, is refused and the item named', () => {
		put(
			DESIGN,
			spec(
				'',
				stmt('R1'),
				stmt('R2'),
				stmt('R3'),
				stmt('R4'),
				stmt('R5'),
				stmt('R6'),
				stmt('R7'),
				stmt('R8', 'from: R1..R5, R7'),
			),
		)
		for (const add of ['R3', 'R4..R6', 'R2..R3', 'R1..R6']) {
			const r = refused({ addFrom: [add] }, 'R8')
			expect(r, add).toMatchObject({ reason: 'overlap', item: 'R1..R5' })
		}
		// an ID the list holds, covered by the range added
		put(
			DESIGN,
			spec(
				'',
				stmt('R1'),
				stmt('R2'),
				stmt('R3'),
				stmt('R4'),
				stmt('R5'),
				stmt('R6'),
				stmt('R7'),
				stmt('R8', 'from: R3'),
			),
		)
		expect(refused({ addFrom: ['R1..R5'] }, 'R8')).toMatchObject({ reason: 'overlap', item: 'R3' })
		// a range that merely adjoins the range of the list is no overlap
		put(
			DESIGN,
			spec(
				'',
				stmt('R1'),
				stmt('R2'),
				stmt('R3'),
				stmt('R4'),
				stmt('R5'),
				stmt('R6'),
				stmt('R7'),
				stmt('R8', 'from: R1..R5'),
			),
		)
		expect(run({ addFrom: ['R6'] }, 'R8')).toMatchObject({ updated: true })
		expect(ann('R8')).toBe('<!-- ail from: R1..R5, R6 -->')
	})
	it('E13: a change that breaks the statement form is refused and what is wrong is said', () => {
		expect(refused({ state: 'directed' }).message).toContain('"directed" is not a state; it is now "decided"')
		expect(refused({ text: 'two\nlines.' }).reason).toBe('form')
		expect(refused({ text: '   ' }).message).toContain('no text')
		expect(refused({ removeFrom: ['R1', 'R2'] }).message).toContain('derived and names no source')
		expect(refused({ addFrom: ['R6; R2'] }).reason).not.toBe('written')
	})
	it('E14: a statement that does not exist is refused, and so is a call that changes nothing', () => {
		expect(refused({ text: 'x.' }, 'R99')).toMatchObject({ reason: 'missing' })
		expect(refused({ text: 'x.' }, `${at(DESIGN)}#R99`).message).toContain('names no statement of')
		expect(refused({ text: 'x.' }, `${at('nope.md')}#R1`).reason).toBe('missing')
		expect(refused({}).reason).toBe('usage')
		expect(refused({ text: 'text of R4.' }).reason).toBe('unchanged')
	})
	it('E34: a record paragraph alone goes to the entry as given, the spec unchanged and a hand edit taken into the registry', () => {
		run({ text: 'first.' })
		const edited = get(DESIGN).replace('first.', 'edited by hand.').replace('from: R1, R2', 'from: R1')
		put(DESIGN, edited)
		expect(checkProject(root).differences).not.toEqual([])
		const r = run({ record: 'The Council edited the text by hand.' })
		expect(r).toMatchObject({ updated: true, id: 'R4', changes: [], files: [RECORD], registry: 'updated' })
		expect(get(DESIGN)).toBe(edited)
		expect(get(RECORD)).toMatch(/## R4\n\n.*\n\nThe Council edited the text by hand\.\n$/)
		expect(checkProject(root)).toMatchObject({ failures: [], differences: [] })
	})
	it('E34: it makes the entry when there is none, and refuses an empty paragraph and an unknown statement', () => {
		expect(run({ record: 'Added by the Council.' }, 'R6')).toMatchObject({ updated: true, record: RECORD })
		expect(get(RECORD)).toMatch(/## R6\n\nAdded by the Council\.\n$/)
		expect(refused({ record: ' ' }).reason).toBe('usage')
		expect(refused({ record: 'x' }, 'R99').reason).toBe('missing')
	})
	it('E37: a settled entry left with more than one paragraph is named, with where to compact it', () => {
		expect(run({ record: 'One.' }, 'R6')).not.toHaveProperty('compact')
		expect(run({ record: 'Two.' }, 'R6')).toMatchObject({ compact: expect.stringContaining(`compact ${DESIGN}#R6`) })
		expect(run({ text: 'changed.', addDecidedBy: DECIDED(1) }, 'R6')).toMatchObject({
			compact: expect.stringContaining('3 paragraphs'),
		})
		run({ record: 'One.' })
		expect(run({ record: 'Two.' })).not.toHaveProperty('compact')
	})
	it("E37: a field bullet's change names its use case's entry, when the use case is settled", () => {
		const uc = (state: string) =>
			`---\nmetadata:\n  ail: "0.1"\n---\n\n# T\n\n### **UC1** — One\n<!-- ail -->\n\n(${state})\n\n- Trigger (decided) the trigger.\n  <!-- ail -->\n\n## Requirements\n\n${stmt('R1')}`
		put(DESIGN, uc('decided'))
		run({ record: 'One.' }, `${at(DESIGN)}#UC1`)
		expect(run({ text: 'a new trigger.', addDecidedBy: DECIDED(1) }, `${at(DESIGN)}#UC1 Trigger`)).toMatchObject({
			compact: expect.stringContaining(`compact ${DESIGN}#UC1 `),
		})
		put(DESIGN, uc('derived'))
		expect(run({ text: 'another.', addDecidedBy: DECIDED(2) }, `${at(DESIGN)}#UC1 Trigger`)).not.toHaveProperty(
			'compact',
		)
	})
	it('E15: a bare ID that more than one statement holds, and a <key>#<ID> name, are refused', () => {
		put(FN, spec(IMP, stmt('R4', '', 'assumed')))
		const r = refused({ text: 'x.' })
		expect(r).toMatchObject({ reason: 'ambiguous' })
		expect(r.candidates?.map((c) => c.file).sort()).toEqual([FN, DESIGN].sort())
		// named by its path it is one
		expect(run({ text: 'x.' }, `${at(FN)}#R4`)).toMatchObject({ updated: true, file: FN })
		const key = refused({ text: 'x.' }, 'spec#R4')
		expect(key).toMatchObject({ reason: 'key-name' })
		expect(key.message).toContain('a key means nothing on the command line')
	})
	it('E16: a use case field bullet is addressed by its use case and label, an outcome sentence by its spec file', () => {
		put(
			DESIGN,
			`---\nmetadata:\n  ail: "0.1"\n---\n\n# T\n\n(derived) The outcome sentence.\n  <!-- ail from: R1 -->\n\n### **UC1** — One\n<!-- ail from: R1 -->\n\n(derived)\n\n- Trigger (derived) the trigger.\n  <!-- ail from: R1 -->\n- Inputs (derived) the inputs.\n  <!-- ail from: R1 -->\n\n## Requirements\n\n${stmt('R1')}${stmt('R2')}`,
		)
		const f = run({ text: 'the new inputs.', addFrom: ['R2'] }, `${at(DESIGN)}#UC1 Inputs`)
		expect(f).toMatchObject({ updated: true, address: `${DESIGN}#UC1 Inputs` })
		expect(get(DESIGN)).toContain('- Inputs (derived) the new inputs.\n  <!-- ail from: R1, R2 -->')
		expect(get(DESIGN)).toContain('- Trigger (derived) the trigger.')
		expect(get(RECORD)).toMatch(/## UC1\n\nUpdated through the command: text\.\n$/)
		const o = run({ state: 'tentative', addFrom: ['R2'], removeFrom: ['R1'] }, at(DESIGN))
		expect(o).toMatchObject({ updated: true, address: DESIGN })
		expect(get(DESIGN)).toContain('(tentative) The outcome sentence.\n  <!-- ail from: R2 -->')
		expect(get(RECORD)).toContain('## Section: T\n\nUpdated through the command: state derived to tentative')
		expect(checkProject(root).failures).toEqual([])
		expect(refused({ text: 'x.' }, `${at(DESIGN)}#UC1 Success`).reason).toBe('missing')
	})
	describe('E48: a use case field with no state', () => {
		const body = (success: string) =>
			`---\nmetadata:\n  ail: "0.1"\n---\n\n# T\n\n### **UC1** — One\n\n- **Trigger:** a branch has merged.\n${success}\n- **Extensions:** none.\n\n## Requirements\n\n${stmt('R1')}${stmt('R2')}`
		const name = () => `${at(DESIGN)}#UC1 Success`
		it('E48: takes a new text over all its wrapped lines, in the form its label has, and no state', () => {
			for (const [was, label] of [
				['- **Success:** each branch is listed\n  under its prefix.', '- **Success:**'],
				['- Success: listed.', '- Success:'],
			] as const) {
				put(DESIGN, body(was))
				expect(run({ text: 'the names come in order.' }, name())).toMatchObject({
					updated: true,
					address: `${DESIGN}#UC1 Success`,
					changes: ['text'],
				})
				expect(get(DESIGN)).toBe(body(`${label} the names come in order.`))
				expect(checkProject(root).failures).toEqual([])
			}
		})
		it('E48: records only the paragraph given, under the use case', () => {
			put(DESIGN, body('- **Success:** listed.'))
			run({ text: 'in order.' }, name())
			expect(existsSync(at(RECORD)) ? get(RECORD) : '').not.toContain('## UC1')
			// V2 refuses an entry of a use case that carries no state, so none is written.
			expect(run({ text: 'sorted.', record: 'G2 asks for it.' }, name())).toMatchObject({
				kept: [expect.stringContaining('UC1 carries no state')],
			})
			expect(existsSync(at(RECORD)) ? get(RECORD) : '').not.toContain('## UC1')
			put(
				DESIGN,
				body('- **Success:** listed.').replace('**UC1** — One\n', '**UC1** — One (A1)\n<!-- ail -->\n\n(derived)\n'),
			)
			run({ text: 'in ascending order.', record: 'G2 asks for it.' }, name())
			expect(get(RECORD)).toMatch(/## UC1\n\nG2 asks for it\.\n$/)
		})
		it('E57: a state given for it writes it as a field bullet, with what else the call gives', () => {
			put(DESIGN, body('- **Success:** listed.'))
			const why = refused({ why: 'x' }, name()).message
			expect(why).toContain('is a field with no state')
			expect(why).toContain('--state')
			expect(run({ state: 'derived', addFrom: ['R1'] }, name())).toMatchObject({ updated: true })
			expect(get(DESIGN)).toBe(body('- Success (derived) listed.\n  <!-- ail from: R1 -->'))
			expect(get(RECORD)).toMatch(/## UC1\n\nUpdated through the command: state derived\.\n$/)
			expect(checkProject(root).failures).toEqual([])
			expect(run({ why: 'G2 asks for it.' }, name())).toMatchObject({ updated: true })
		})
		it('E57: the bullet is still named by its use case when the heading is no statement', () => {
			put(DESIGN, body('- **Success:** listed.'))
			run({ state: 'assumed' }, name())
			expect(run({ text: 'in order.' }, name())).toMatchObject({ updated: true })
			expect(get(DESIGN)).toBe(body('- Success (assumed) in order.\n  <!-- ail -->'))
		})
		it('E57: keeps the list under the bullet above its annotation, and replaces one already there', () => {
			put(DESIGN, body('- **Success:** listed.\n  <!-- ail from: R2 -->'))
			expect(run({ state: 'assumed' }, name())).toMatchObject({ updated: true })
			expect(get(DESIGN)).toBe(body('- Success (assumed) listed.\n  <!-- ail from: R2 -->'))
			put(DESIGN, body('- Success:\n  - **UC1.1** (assumed) listed.\n    <!-- ail -->'))
			expect(run({ state: 'assumed' }, name())).toMatchObject({ updated: true })
			expect(get(DESIGN)).toBe(
				body('- Success (assumed):\n  - **UC1.1** (assumed) listed.\n    <!-- ail -->\n  <!-- ail -->'),
			)
		})
		it('R565: the reason of a statement is removed and the rest kept, and none to remove is refused', () => {
			put(DESIGN, spec('', stmt('R1'), stmt('R2', 'from: R1; sdd.why: old reason', 'derived')))
			expect(run({ removeWhy: true }, 'R2')).toMatchObject({ updated: true })
			expect(ann('R2')).toBe('<!-- ail from: R1 -->')
			expect(refused({ removeWhy: true }, 'R2').reason).toBe('not-carried')
		})
		it('R566: a bullet with no state is given one with its annotation, and until then is named as having none', () => {
			put(DESIGN, body('- **Success:** listed.'))
			expect(refused({ why: 'x' }, name()).message).toContain('is a field with no state')
			expect(run({ state: 'assumed' }, name())).toMatchObject({ updated: true })
			expect(get(DESIGN)).toBe(body('- Success (assumed) listed.\n  <!-- ail -->'))
		})
		it('E57: leaves wrapped lines, a table, and a quote as they are', () => {
			for (const after of ['\n  | a | b |\n  | - | - |', '\n| a |\n| - |', '\n> quoted.']) {
				put(DESIGN, body(`- **Success:** the columns${after}`))
				expect(run({ state: 'assumed' }, name())).toMatchObject({ updated: true })
				for (const line of after.split('\n')) expect(get(DESIGN).split('\n')).toContain(line)
				expect(get(DESIGN)).toContain('- Success (assumed) the columns\n')
			}
			put(DESIGN, body('- **Success:** listed\n  in order.'))
			run({ state: 'assumed' }, name())
			expect(get(DESIGN)).toBe(body('- Success (assumed) listed\n  in order.\n  <!-- ail -->'))
		})
		it('E57: takes text from the next line, an outdented line, and a line that only opens with a pipe', () => {
			for (const [was, now] of [
				['- **Success:**\n  the text.', '- Success (assumed)\n  the text.'],
				['- **Success:** listed\nin order.', '- Success (assumed) listed\n  in order.'],
			] as const) {
				put(DESIGN, body(was))
				expect(run({ state: 'assumed' }, name())).toMatchObject({ updated: true })
				expect(get(DESIGN)).toBe(body(`${now}\n  <!-- ail -->`))
			}
			put(DESIGN, body('- **Success:** listed with count\n  | size per row.'))
			expect(run({ state: 'assumed', text: 'new.' }, name())).toMatchObject({ updated: true })
			expect(get(DESIGN)).toBe(body('- Success (assumed) new.\n  <!-- ail -->'))
		})
		it('E57: leaves a table with no closing pipe and a rule, whether or not the text changes', () => {
			for (const after of ['\n  | a | b\n  |---|---\n  | 1 | 2', '\n---']) {
				put(DESIGN, body(`- **Success:** the columns${after}`))
				expect(run({ state: 'assumed', text: 'new.' }, name())).toMatchObject({ updated: true })
				expect(get(DESIGN)).toContain(after)
			}
		})
		it('E57: takes the annotation already after the text, wherever it is indented', () => {
			for (const held of [
				'<!-- ail from: R1 -->',
				'    <!-- ail from: R1 -->',
				'  <!-- ail from: R1 -->\n  - nested.',
			]) {
				put(DESIGN, body(`- **Success:** listed.\n${held}`))
				expect(run({ state: 'derived' }, name())).toMatchObject({ updated: true })
				expect(get(DESIGN).match(/<!-- ail from: R1 -->/g)).toHaveLength(1)
				expect(get(DESIGN).match(/<!-- ail -->/g)).toHaveLength(2)
			}
		})
		it('E57: checks the state as for any statement', () => {
			put(DESIGN, body('- **Success:** listed.'))
			expect(refused({ state: 'derived' }, name()).message).toContain('names no source')
			expect(refused({ state: 'approved' }, name()).reason).toBe('settled')
			expect(refused({ state: 'nonsense' }, name()).reason).toBe('form')
		})
		it('E57: a command that cannot act on the bullet says it has no state and gives the call', () => {
			put(DESIGN, body('- **Success:** listed.'))
			const r = removeStatement(root, { statement: 'UC1 Success', cwd: root, successor: 'none' })
			expect((r as { message: string }).message).toContain('bullet with no state')
			expect((r as { message: string }).message).toContain('--state')
			const read = showStatement(root, 'UC1 Success', root)
			expect((read as { message: string }).message).toContain('bullet with no state')
		})
		it('E56: a why is removed, and the rest of the annotation kept', () => {
			put(DESIGN, spec('', stmt('R1'), stmt('R2', 'from: R1; sdd.why: old reason', 'derived')))
			expect(run({ removeWhy: true }, 'R2')).toMatchObject({ updated: true, changes: ['why'] })
			expect(ann('R2')).toBe('<!-- ail from: R1 -->')
			expect(refused({ removeWhy: true }, 'R2').reason).toBe('not-carried')
			expect(refused({ removeWhy: true, why: 'new' }, 'R2').reason).toBe('usage')
		})
		it('E48: refuses a why, a reference, the same text, and a field the use case does not hold', () => {
			put(DESIGN, body('- **Success:** listed.'))
			expect(refused({ text: 'x.', why: 'y' }, name()).message).toContain('is a field with no state')
			expect(refused({ text: 'x.', addFrom: ['R1'] }, name()).reason).toBe('form')
			expect(refused({ text: 'listed.' }, name()).reason).toBe('unchanged')
			expect(refused({ text: 'x.' }, `${at(DESIGN)}#UC1 Inputs`).reason).toBe('missing')
			expect(get(DESIGN)).toBe(body('- **Success:** listed.'))
		})
	})
	it('E31: a change of a use case state rewrites the line under its heading, and leaves the heading and so its link', () => {
		const before = `---\nmetadata:\n  ail: "0.1"\n---\n\n# T\n\n### **UC1** — One (A1)\n\n<!-- ail from: R1 -->\n\n(derived)\n\n## Requirements\n\n${stmt('R1')}`
		put(DESIGN, before)
		expect(run({ state: 'approved', addDecidedBy: DECIDED() }, `${at(DESIGN)}#UC1`)).toMatchObject({ updated: true })
		expect(get(DESIGN)).toBe(
			before
				.replace('\n(derived)\n', '\n(approved)\n')
				.replace('from: R1 -->\n\n(approved)', 'from: R1; sdd.decided-by: Council 2026-01-01 -->\n\n(approved)'),
		)
	})
	it('E31: a use case that holds its state in its heading is refused, saying where the state goes', () => {
		put(
			DESIGN,
			`---\nmetadata:\n  ail: "0.1"\n---\n\n# T\n\n### **UC1** (derived) — One (A1)\n\n<!-- ail from: R1 -->\n\n## Requirements\n\n${stmt('R1')}`,
		)
		const r = refused({ state: 'approved' }, `${at(DESIGN)}#UC1`)
		expect(r.message).toContain('on the line `### **UC1** (derived) — One (A1)`')
		expect(r.message).toContain('move `(derived)` out of the heading to its own line under it')
	})
	it('E31: a use case of a spec takes a new title after its state and dash, and a new state', () => {
		put(
			DESIGN,
			`---\nmetadata:\n  ail: "0.1"\n---\n\n# T\n\n### **UC1** — One (A1)\n\n<!-- ail from: R1 -->\n\n(derived)\n\n## Requirements\n\n${stmt('R1')}`,
		)
		for (const text of ['Two (A1)', '— Three (A1)']) {
			expect(run({ text }, `${at(DESIGN)}#UC1`)).toMatchObject({ updated: true })
			expect(get(DESIGN)).toContain(
				`### **UC1** — ${text.replace('— ', '')}\n\n<!-- ail from: R1 -->\n\n(derived)\n\n## Requirements`,
			)
		}
		expect(run({ state: 'approved', addDecidedBy: DECIDED() }, `${at(DESIGN)}#UC1`)).toMatchObject({ updated: true })
		expect(get(DESIGN)).toContain(
			'### **UC1** — Three (A1)\n\n<!-- ail from: R1; sdd.decided-by: Council 2026-01-01 -->\n\n(approved)\n',
		)
	})
	it('E17: a sdd.decided-by item is added and removed, a label joining its source group, and the others stay', () => {
		put(
			DESIGN,
			spec(
				'  ail.imports.cyber-sdd: https://github.com/cyberuni/cyber-sdd\n',
				stmt('R1'),
				stmt('R4', 'sdd.decided-by: cyber-sdd#289 Q1, Council 2026-12-20', 'derived'),
			),
		)
		expect(run({ addDecidedBy: ['cyber-sdd#289 O2'] })).toMatchObject({ updated: true })
		expect(ann('R4')).toBe('<!-- ail sdd.decided-by: cyber-sdd#289 {Q1, O2}, Council 2026-12-20 -->')
		expect(run({ addDecidedBy: ['cyber-sdd#290 F3', 'Council 2026-12-20 Q9'] })).toMatchObject({ updated: true })
		expect(ann('R4')).toBe(
			'<!-- ail sdd.decided-by: cyber-sdd#289 {Q1, O2}, Council 2026-12-20, cyber-sdd#290 F3, Council 2026-12-20 Q9 -->',
		)
		expect(run({ removeDecidedBy: ['cyber-sdd#289 Q1'] })).toMatchObject({ updated: true })
		expect(ann('R4')).toContain('cyber-sdd#289 O2, Council')
		expect(run({ removeDecidedBy: ['cyber-sdd#289 O2', 'cyber-sdd#290 F3'] })).toMatchObject({ updated: true })
		expect(ann('R4')).toBe('<!-- ail sdd.decided-by: Council 2026-12-20, Council 2026-12-20 Q9 -->')
		expect(refused({ addDecidedBy: ['Council 2026-12-20 Q9'] })).toMatchObject({ reason: 'already-carried' })
		expect(refused({ removeDecidedBy: ['cyber-sdd#289 Q1'] })).toMatchObject({ reason: 'not-carried' })
		expect(checkProject(root).failures).toEqual([])
	})
	it('E18: a sdd.decided-by item that is not valid is refused and named', () => {
		const bad = refused({ addDecidedBy: ['nokey#12 Q1'] })
		expect(bad).toMatchObject({ reason: 'reference' })
		expect(bad.message).toContain('nokey#12')
		expect(refused({ addDecidedBy: ['garbage'] }).message).toContain('garbage')
	})
	it('E19: a key and a URL given for a file of another project add the entry with the reference, and a key given none is refused', () => {
		const r = run({
			addDecidedBy: ['research#12 Q1'],
			entries: [{ key: 'research', url: 'https://github.com/acme/research' }],
		})
		expect(r).toMatchObject({
			updated: true,
			entries: [{ record: 'imports', key: 'research', reference: 'https://github.com/acme/research' }],
		})
		expect(get(DESIGN)).toContain('  ail.imports.research: https://github.com/acme/research\n')
		expect(ann('R4')).toContain('sdd.decided-by: research#12 Q1')
		expect(maybe(RECORD)).toBeNull()
		// a reference through an undeclared key given no URL is refused as UC20.1 says
		const none = refused({ addDecidedBy: ['other#5 Q1'] })
		expect(none.message).toContain('other#5')
		// an entry no added reference uses, and a key already declared for another file, are refused
		expect(refused({ addFrom: ['R6'], entries: [{ key: 'x', url: 'https://x.io/a' }] }).reason).toBe('usage')
		expect(
			refused({
				addDecidedBy: ['research#13 Q1'],
				entries: [{ key: 'research', url: 'https://github.com/acme/other' }],
			}).reason,
		).toBe('entry')
		expect(refused({ addDecidedBy: ['r#13 Q1'], entries: [{ key: 'r', url: 'not a url' }] }).reason).toBe('entry')
		expect(checkProject(root).failures).toEqual([])
	})
	it('E20: a reference to a statement marked to be removed is refused, the statement and its mark named', () => {
		put(DESIGN, spec('', stmt('R1'), stmt('R2', 'sdd.removing: gone soon'), stmt('R4', 'from: R1', 'derived')))
		const r = refused({ addFrom: ['R2'] })
		expect(r).toMatchObject({ reason: 'marked-reference' })
		expect(r.message).toContain('marked to be removed')
		expect(r.message).toContain('gone soon')
		// a reference it already carried does not block a change of its text
		put(DESIGN, spec('', stmt('R1'), stmt('R2', 'sdd.removing: gone soon'), stmt('R4', 'from: R2', 'derived')))
		expect(run({ text: 'x.' })).toMatchObject({ updated: true })
	})
	it('E21: a file another writer changed after it was read stops the write, which names it and writes none', () => {
		const before = snapshot()
		const r = updateStatement(
			root,
			{ statement: 'R4', cwd: root, stillTrue, text: 'x.' },
			{ history: noHistory, afterCheck: () => put(DESIGN, `${get(DESIGN)}\nchanged\n`) },
		)
		expect(r).toMatchObject({ updated: false, reason: 'changed' })
		expect(r.updated === false && r.message).toContain('.agents/spec/README.md changed since it was read')
		expect(get(FN)).toBe(before.fn)
		expect(existsSync(at(RECORD))).toBe(false)
	})
	it('E22: a failure found before the writes leaves every file, and one during them is reported with the files written', () => {
		// before: a registry that cannot be read refuses the command and names it
		put(REGISTRY_FILE, '{not json')
		const reg = refused({ text: 'x.' })
		expect(reg).toMatchObject({ reason: 'registry' })
		expect(reg.message).toContain('registry.json')
		rmSync(at(REGISTRY_FILE))
		// during: the second write fails; the first is not undone and is named
		let n = 0
		const r = updateStatement(
			root,
			{ statement: 'R4', cwd: root, stillTrue, text: 'x.' },
			{
				history: noHistory,
				write: (p, t) => {
					if (++n === 2) throw new Error('disk full')
					writeFileSync(p, t)
				},
			},
		)
		expect(r).toMatchObject({
			updated: false,
			reason: 'partial-write',
			written: [DESIGN],
		})
		expect(r.updated === false && r.message).toContain('not undone')
		expect(get(DESIGN)).toContain('(derived) x.')
		expect(existsSync(at(RECORD))).toBe(false)
	})
	it('E23: rules.mjs update gives the result of updateStatement for the same input', () => {
		const script = join(import.meta.dirname, '../../skills/spec-controller/scripts/rules.mjs')
		const exec = (...args: string[]) => spawnSync('node', [script, 'update', ...args], { cwd: root, encoding: 'utf8' })
		const ok = exec(
			at(`${DESIGN}#R4`),
			'--text',
			'via the script.',
			'--add-from',
			'R6',
			'--remove-serves',
			'R3',
			'--record',
			'By the Council.',
			...stillTrue.flatMap((a) => ['--still-true', a]),
		)
		expect(ok.status).toBe(0)
		expect(JSON.parse(ok.stdout)).toMatchObject({ updated: true, id: 'R4', files: expect.arrayContaining([DESIGN]) })
		expect(get(DESIGN)).toContain('- **R4** (derived) via the script.\n  <!-- ail from: R1, R2, R6 -->')
		const before = get(DESIGN)
		const bad = exec('R4', '--remove-from', 'R9')
		expect(bad.status).toBe(1)
		expect(JSON.parse(bad.stdout)).toMatchObject({ updated: false, reason: 'not-carried' })
		expect(get(DESIGN)).toBe(before)
		expect(exec('R4').status).toBe(1)
		expect(exec().status).toBe(2)
	})
	it('E24: a reference to add to a statement of a spec file marked to be removed is refused with the mark named, and a reference the statement already carries does not block (spec-integrity#UC27.11, spec-integrity#R496)', () => {
		put(DESIGN, markFile(get(DESIGN)))
		unsettle(FN, 'E1')
		const r = refused({ addFrom: ['spec#R2'] }, `${FN}#E1`)
		expect(r).toMatchObject({ reason: 'marked-file' })
		expect(r.message).toContain('gone soon')
		expect(run({ text: 'x.' }, `${FN}#E1`)).toMatchObject({ updated: true })
	})
	it('E25: a line address names the state-opening line at that line, a statement wrapped past its state still updates, and a line that is none is refused', () => {
		put(
			DESIGN,
			`---\nmetadata:\n  ail: "0.1"\n---\n\n# T\n\n(derived) First.\n  <!-- ail from: R1 -->\n\n(derived) Second.\n  <!-- ail from: R1 -->\n\n## Requirements\n\n${stmt('R1')}- **R2** (derived)\n  wrapped text.\n  <!-- ail from: R1 -->\n- (derived) **Trigger:** a bullet with a state and no ID.\n  <!-- ail from: R1 -->\n`,
		)
		expect(refused({ text: 'x.' }, at(DESIGN)).reason).toBe('ambiguous')
		const r = run({ removeFrom: ['R1'], addFrom: ['R2'] }, `${at(DESIGN)}:11`)
		expect(r, JSON.stringify(r)).toMatchObject({ updated: true, address: `${DESIGN}:11` })
		expect(get(DESIGN)).toContain('(derived) Second.\n  <!-- ail from: R2 -->')
		expect(get(DESIGN)).toContain('(derived) First.\n  <!-- ail from: R1 -->')
		const no = refused({ text: 'x.' }, `${at(DESIGN)}:6`)
		expect(no.message).toContain('is no statement line, it is `# T`')
		expect(refused({ text: 'x.' }, `${at(DESIGN)}:99`).reason).toBe('missing')
		const w = run({ text: 'changed text.', record: 'Why.' }, `${at(DESIGN)}:18`)
		expect(w).toMatchObject({ updated: true })
		expect(run({ addServes: ['R1'] }, `${at(DESIGN)}:18`)).toMatchObject({ updated: true })
		expect(get(DESIGN)).toContain('- **R2** (derived) changed text.')
		// A list item that opens with its state and holds no ID is such a line too.
		expect(
			run({ addDecidedBy: ['Council 2026-12-09'], removeFrom: ['R1'], record: 'Why.' }, `${at(DESIGN)}:20`),
		).toMatchObject({
			updated: true,
		})
		expect(get(DESIGN)).toContain(
			'- (derived) **Trigger:** a bullet with a state and no ID.\n  <!-- ail sdd.decided-by: Council 2026-12-09 -->',
		)
		// The record paragraph of an ID-less line goes to the entry folder-check E32 reads: its section, not the bare title.
		expect(get(RECORD)).toContain('## Section: Requirements\n')
		expect(get(RECORD)).not.toMatch(/^## Requirements$/m)
		expect(get(RECORD)).not.toContain('## **')
	})
	it("E30: a new why replaces the statement's sdd.why, alone or beside other changes, and the same why changes nothing", () => {
		put(DESIGN, spec('', stmt('R1'), stmt('R4', 'from: R1; sdd.why: the old reason', 'derived')))
		expect(run({ why: 'the new reason' })).toMatchObject({ updated: true, changes: ['why'] })
		expect(ann('R4')).toBe('<!-- ail from: R1; sdd.why: the new reason -->')
		expect(maybe(RECORD)).toBeNull()
		expect(refused({ why: 'the new reason' }).reason).toBe('unchanged')
		expect(refused({ why: 'a\nb' }).reason).toBe('usage')
		expect(refused({ why: ' ' }).reason).toBe('usage')
		expect(run({ why: 'a third', addServes: ['R1'] })).toMatchObject({ updated: true })
		expect(ann('R4')).toBe('<!-- ail from: R1; sdd.serves: R1; sdd.why: a third -->')
		expect(checkProject(root).failures).toEqual([])
	})
	it('E26: a statement whose text starts on the line after its state keeps its form when only its references change', () => {
		put(DESIGN, spec('', stmt('R1'), '- **R2** (derived)\n  wrapped text.\n  <!-- ail from: R1 -->\n'))
		expect(run({ addServes: ['R1'] }, 'R2')).toMatchObject({ updated: true })
		expect(get(DESIGN)).toContain('- **R2** (derived)\n  wrapped text.\n  <!-- ail from: R1; sdd.serves: R1 -->')
	})
	it('E29: a state changed with the text unchanged, or a reference alone, keeps every wrapped line of a paragraph, a list item, and a field bullet, and changes only the state on the first line', () => {
		const wrapped = `---\nmetadata:\n  ail: "0.1"\n---\n\n# T\n\n(derived) First line\nsecond line\nthird line.\n  <!-- ail from: R1 -->\n\n## Requirements\n\n${stmt('R1')}- **R2** (derived) wraps\n  over lines.\n  <!-- ail from: R1 -->\n- (derived) **Trigger:** a field\n  wrapped below.\n  <!-- ail from: R1 -->\n- **R3** (derived)\n  state alone,\n  then two lines.\n  <!-- ail from: R1 -->\n`
		put(DESIGN, wrapped)
		const line = (needle: string) =>
			get(DESIGN)
				.split('\n')
				.findIndex((l) => l.includes(needle)) + 1
		const trigger = `${at(DESIGN)}:${line('**Trigger:**')}`
		// A reference alone.
		expect(run({ addServes: ['R1'] }, `${at(DESIGN)}:8`)).toMatchObject({ updated: true })
		expect(run({ addServes: ['R1'] }, 'R2')).toMatchObject({ updated: true })
		expect(run({ addServes: ['R1'] }, trigger)).toMatchObject({ updated: true })
		// A state alone.
		expect(run({ state: 'assumed' }, `${at(DESIGN)}:8`)).toMatchObject({ updated: true })
		expect(run({ state: 'assumed' }, 'R2')).toMatchObject({ updated: true })
		expect(run({ state: 'assumed' }, trigger)).toMatchObject({ updated: true })
		expect(run({ state: 'assumed' }, 'R3')).toMatchObject({ updated: true })
		// The text as it is and the state as it is change nothing.
		expect(run({ state: 'assumed', text: 'wraps over lines.' }, 'R2')).toMatchObject({ updated: false })
		const out = get(DESIGN)
		expect(out).toContain('\n(assumed) First line\nsecond line\nthird line.\n  <!-- ail from: R1; sdd.serves: R1 -->\n')
		expect(out).toContain('- **R2** (assumed) wraps\n  over lines.\n  <!-- ail from: R1; sdd.serves: R1 -->')
		expect(out).toContain('- (assumed) **Trigger:** a field\n  wrapped below.\n  <!-- ail from: R1; sdd.serves: R1 -->')
		expect(out).toContain('- **R3** (assumed)\n  state alone,\n  then two lines.\n  <!-- ail from: R1 -->')
	})
	describe('a passage past the first paragraph (spec-integrity#UC20.21, R564)', () => {
		const LONG = [
			'- **R4** (derived) The ways are narrow. They are:',
			'',
			'  | Way | Reads |',
			'  | --- | --- |',
			'  | `one` | the spec and is ready |',
			'',
			'  A change waits until the spec holds it and is',
			'  ready (R2). It goes up by',
			'  placement: twice, twice.',
			'',
			'  - an item that names the way',
			'  - **R4.1** (derived) another statement waits here.',
			'    <!-- ail from: R1 -->',
			'',
			'  ```text',
			'  a fence waits here',
			'  ```',
			'  <!-- ail from: R1, R2; sdd.serves: R3 -->',
		]
		const long = (state = 'derived') =>
			put(
				DESIGN,
				spec('', stmt('R1'), stmt('R2'), stmt('R3'), `${LONG.join('\n').replace('derived', state)}\n`, stmt('R6')),
			)
		beforeEach(() => long())

		it('E53: it is replaced across its line breaks, and every other line keeps its bytes', () => {
			const before = get(DESIGN).split('\n')
			const r = run({ replace: 'holds it and is ready (R2).', with: 'holds it, and no more (R2).', record: 'Said so.' })
			expect(r).toMatchObject({ updated: true, id: 'R4', changes: ['text'], next: expect.any(String) })
			const at = before.indexOf('  A change waits until the spec holds it and is')
			before.splice(at, 2, '  A change waits until the spec holds it, and no more (R2). It goes up by')
			expect(get(DESIGN)).toBe(before.join('\n'))
			expect(get(RECORD)).toMatch(/## R4\n\nSaid so\.\n$/)
			expect(checkProject(root).failures).toEqual([])
		})
		it('E53: a settled statement needs a decision, an unsettled one the answer of E49, and the entry left is to compact', () => {
			const words = { replace: 'It goes up', with: 'It goes down' }
			expect(refused({ ...words, stillTrue: undefined }).reason).toBe('settled-source')
			long('decided')
			expect(refused(words).reason).toBe('settled')
			expect(run({ ...words, addDecidedBy: DECIDED(1), record: 'One.' })).toMatchObject({ updated: true })
			const r = run({ replace: 'It goes down', with: 'It goes up', addDecidedBy: DECIDED(2), record: 'Two.' })
			expect(r).toMatchObject({ updated: true, compact: expect.stringContaining('2 paragraphs') })
			expect(get(DESIGN)).toContain('sdd.decided-by: Council 2026-01-01, Council 2026-01-02')
		})
		it('E53: two passages of one statement are replaced in one call, and an item of a list in it too', () => {
			const change = { statement: 'R4', cwd: root, stillTrue }
			const r = updateStatements(
				root,
				[
					{ ...change, replace: 'It goes up', with: 'It goes down' },
					{ ...change, replace: 'names the way', with: 'names a way' },
				],
				{ history: noHistory },
			)
			expect(r).toMatchObject({ updated: true })
			expect(get(DESIGN)).toContain('It goes down by')
			expect(get(DESIGN)).toContain('  - an item that names a way\n')
		})
		it.each([
			['twice', 'ambiguous', 'stands 2 times'],
			['no such words', 'missing', 'stands 0 times'],
			['The ways are narrow', 'missing', 'it stands in the first paragraph'],
			['the spec and is ready', 'missing', 'stands 0 times'],
			['another statement waits', 'missing', 'stands 0 times'],
			['a fence waits', 'missing', 'stands 0 times'],
			['sdd.serves: R3', 'missing', 'stands 0 times'],
			['text of R6', 'missing', 'stands 0 times'],
			['twice. - an item', 'missing', 'stands 0 times'],
		])('E54: "%s" is refused with its count', (replace, reason, message) => {
			const r = refused({ replace, with: 'other words' })
			expect(r.reason).toBe(reason)
			expect(r.message).toContain(message)
		})
		it.each([
			['no words', { replace: 'It goes up' }, 'usage'],
			['no passage', { with: 'It goes up' }, 'usage'],
			['empty words', { replace: 'It goes up', with: ' ' }, 'usage'],
			['two lines', { replace: 'It goes up', with: 'a\nb' }, 'usage'],
			['a whole text beside it', { replace: 'It goes up', with: 'a', text: 'b' }, 'usage'],
			['a comment mark', { replace: 'It goes up', with: 'It <!-- goes' }, 'form'],
			['the end of a comment', { replace: 'It goes up', with: 'It --!> goes' }, 'form'],
			['a list item', { replace: 'placement: twice,', with: '- placement:' }, 'form'],
			['a table row', { replace: 'placement: twice,', with: '| placement:' }, 'form'],
			['a heading', { replace: 'A change waits', with: '# A change waits' }, 'form'],
		])('E55: a change with %s is refused', (_, input, reason) => {
			expect(refused(input).reason).toBe(reason)
		})
		it('E55: a use case and its fields are refused', () => {
			put(
				FN,
				`${spec(IMP, stmt('E1', 'from: spec#R1'))}\n### **UC1** — Go (A1)\n\n<!-- ail from: spec#R1 -->\n\n(derived)\n\n- Trigger (derived) it goes.\n  <!-- ail from: spec#R1 -->\n`,
			)
			for (const name of [`${FN}#UC1`, `${FN}#UC1 Trigger`])
				expect(refused({ replace: 'it goes', with: 'it stays' }, name).reason).toBe('form')
		})
	})
	it('E28: a new text replaces every wrapped line of a paragraph, a list item, and a field bullet, up to the annotation', () => {
		put(
			DESIGN,
			`---\nmetadata:\n  ail: "0.1"\n---\n\n# T\n\n(derived) First line\nsecond line\nthird line.\n  <!-- ail from: R1 -->\n\n## Requirements\n\n${stmt('R1')}- **R2** (derived) wraps\n  over lines.\n  <!-- ail from: R1 -->\n- (derived) **Trigger:** a field\n  wrapped below.\n  <!-- ail from: R1 -->\n`,
		)
		const line = (needle: string) =>
			get(DESIGN)
				.split('\n')
				.findIndex((l) => l.includes(needle)) + 1
		const first = run({ text: 'One line.' }, `${at(DESIGN)}:8`)
		expect(first, JSON.stringify(first)).toMatchObject({ updated: true })
		expect(run({ text: 'Two.' }, 'R2')).toMatchObject({ updated: true })
		expect(run({ text: '**Trigger:** x.' }, `${at(DESIGN)}:${line('**Trigger:**')}`)).toMatchObject({ updated: true })
		const out = get(DESIGN)
		expect(out).toContain('\n(derived) One line.\n  <!-- ail from: R1 -->\n')
		expect(out).not.toMatch(/second line|third line/)
		expect(out).toContain('- **R2** (derived) Two.\n  <!-- ail from: R1 -->')
		expect(out).toContain('- (derived) **Trigger:** x.\n  <!-- ail from: R1 -->')
		expect(out).not.toMatch(/wrapped below|over lines/)
	})
	describe('a use case of a code spec (spec-integrity#R548)', () => {
		const UC = (heading: string, annotation?: string, state = 'approved') =>
			spec(
				IMP,
				`### ${heading}\n${annotation === undefined ? '' : `${annotation}\n`}\n${heading.startsWith('**') ? `(${state})\n\n` : ''}- **Trigger:** x.\n`,
			).replace('## Requirements\n\n### ', '## Use cases\n\n### ')
		const BOLD = '**UC1** — Keep a note (A1)'
		const ucAddress = () => `${at(FN)}#UC1`
		it('E31: a use case is updated by <path>#UC<n>: its title and actors text, and an item of its lists, with a paragraph in its entry', () => {
			put(FN, UC(BOLD, '<!-- ail sdd.serves: spec#R1 -->', 'assumed'))
			const r = run({ text: 'Keep another note (A1)', addServes: ['spec#R2'], addFrom: ['spec#R3'] }, ucAddress())
			expect(r, JSON.stringify(r)).toMatchObject({ updated: true, id: 'UC1', address: `${FN}#UC1`, file: FN })
			expect(get(FN)).toContain(
				'### **UC1** — Keep another note (A1)\n<!-- ail from: spec#R3; sdd.serves: spec#{R1, R2} -->\n\n(assumed)\n\n- **Trigger:** x.',
			)
			// the dash may begin the text, and a removal reads the item as any statement's
			expect(run({ text: '— Keep a note (A1)', removeServes: ['spec#R1'] }, ucAddress())).toMatchObject({
				updated: true,
			})
			expect(get(FN)).toContain(
				'### **UC1** — Keep a note (A1)\n<!-- ail from: spec#R3; sdd.serves: spec#R2 -->\n\n(assumed)',
			)
			expect(get('src/a.changes.md')).toMatch(/## UC1\n\n(?:.*\n)*Updated through the command: text\.\n$/)
			// an item that names nothing is refused as for any statement
			expect(refused({ addServes: ['spec#R99'] }, ucAddress()).reason).toBe('reference')
		})
		it('E32: a state given for a use case of a code spec is refused, naming project-spec#R305, and no file changes', () => {
			put(FN, UC(BOLD, '<!-- ail -->'))
			const r = refused({ state: 'decided' }, ucAddress())
			expect(r.message).toContain('R305')
			expect(r.message).toContain('field bullets')
			expect(refused({ state: 'approved', text: 'Keep another note (A1)' }, ucAddress()).message).toContain('R305')
		})
		it('E33: a plain heading is refused naming the heading form, and a heading with no annotation line is given one', () => {
			put(FN, UC('UC1 — Keep a note (A1)'))
			const plain = refused({ addServes: ['spec#R1'] }, ucAddress())
			expect(plain.message).toContain('R199')
			expect(plain.message).toContain('write it as `### **UC1** — Keep a note (A1)`')
			put(FN, UC(BOLD, undefined, 'assumed'))
			const r = run({ addServes: ['spec#R1'] }, ucAddress())
			expect(r, JSON.stringify(r)).toMatchObject({ updated: true })
			expect(get(FN)).toContain(
				'### **UC1** — Keep a note (A1)\n\n<!-- ail sdd.serves: spec#R1 -->\n\n(assumed)\n\n- **Trigger:** x.',
			)
			put(FN, UC(BOLD, undefined, 'assumed'))
			expect(refused({ text: 'Keep a note (A1)' }, ucAddress()).reason).toBe('unchanged')
		})
	})
})

describe('update: a change with no effect (spec-integrity#UC20)', () => {
	it('E35: a call in which one requested change has no effect is refused whole and names it (spec-integrity#R535, spec-integrity#UC20.17)', () => {
		put(DESIGN, spec('', stmt('R1'), stmt('R4', 'from: R1; sdd.why: old', 'derived')))
		const cases: [Parameters<typeof refused>[0], string][] = [
			[{ text: 'text of R4.', addServes: ['R1'] }, 'text'],
			[{ state: 'derived', addServes: ['R1'] }, 'state derived'],
			[{ why: 'old', addServes: ['R1'] }, 'why'],
			[{ text: 'new words.', state: 'derived' }, 'state derived'],
		]
		for (const [input, named] of cases) {
			const r = refused(input)
			expect(r.reason).toBe('unchanged')
			expect(r.message).toContain(named)
		}
	})
	it('E38: what is left to do is named only when the text of a spec changed', () => {
		const next = (r: ReturnType<typeof run>) => (r as { next?: string }).next
		expect(next(run({ text: 'new words.' }))).toContain('`assumed` or ask it')
		expect(next(run({ state: 'approved' }))).toBeUndefined()
		expect(next(run({ why: 'another reason' }))).toBeUndefined()
		expect(next(run({ record: 'A note.' }))).toBeUndefined()
		expect(next(run({ text: 'new words.' }, 'src/a.spec.md#E1'))).toBeUndefined()
	})
})

describe('update: several statements in one call (spec-integrity#UC20)', () => {
	const batch = (changes: UpdateInput[]) => updateStatements(root, changes, { history: noHistory })
	const change = (statement: string, input: Partial<UpdateInput>): UpdateInput => ({
		statement,
		cwd: root,
		stillTrue,
		...input,
	})
	/** Every file of the project with its bytes. */
	const files = () =>
		Object.fromEntries(
			(readdirSync(root, { recursive: true, withFileTypes: true }) as import('node:fs').Dirent[])
				.filter((e) => e.isFile())
				.map((e) => join(e.parentPath, e.name))
				.sort()
				.map((p) => [p.slice(root.length + 1), readFileSync(p, 'utf8')]),
		)
	const refusedMany = (changes: UpdateInput[]) => {
		const before = files()
		const r = batch(changes)
		expect(files()).toEqual(before)
		if (r.updated) throw new Error('expected a refusal')
		return r
	}

	it('E39: every change is written in one call, each change reading what the ones before it left', () => {
		const r = batch([
			change('R4', { text: 'first.' }),
			change('R4', { text: 'second.', record: 'A second time.' }),
			change(`${FN}#E1`, { addFrom: ['spec#R2'] }),
		])
		expect(r).toMatchObject({ updated: true, registry: 'created' })
		expect(get(DESIGN)).toContain('- **R4** (derived) second.')
		expect(get(RECORD)).toMatch(/## R4\n\nUpdated through the command: text\.\n\nA second time\.\n$/)
		expect(ann('E1', FN)).toBe('<!-- ail from: spec#{R1, R2} -->')
		expect(checkProject(root).failures).toEqual([])
	})
	it('E40: a reference through a key a later change declares is written, though the first change alone is refused (spec-integrity#UC20.19)', () => {
		put('other.spec.md', spec('', stmt('R1'), stmt('R2')))
		const url = 'https://example.com/other'
		const first = change('R4', { addFrom: ['other#R1'] })
		expect(refused(first)).toMatchObject({ reason: 'reference' })
		const r = batch([first, change('R6', { addFrom: ['other#R2'], entries: [{ key: 'other', url }] })])
		expect(r).toMatchObject({ updated: true })
		expect(get(DESIGN)).toContain(`ail.imports.other: ${url}`)
		expect(checkProject(root).failures).toEqual([])
	})
	it('E40: a change with no effect after the changes before it refuses the call (spec-integrity#R535)', () => {
		const r = refusedMany([change('R4', { text: 'same.' }), change('R4', { text: 'same.' })])
		expect(r).toMatchObject({ reason: 'unchanged', at: 2 })
	})
	it('E49: a change of a list is refused with its answer in stillTrue, and written with it (spec-integrity#R563)', () => {
		const bare = change('R4', { text: 'changed.', stillTrue: undefined })
		const r = refusedMany([change('R6', { addFrom: ['R2'] }), bare])
		expect(r).toMatchObject({ reason: 'settled-source', at: 2 })
		expect(r.message).toContain('in a --batch file with these addresses in its stillTrue')
		expect(batch([{ ...bare, stillTrue }])).toMatchObject({ updated: true })
	})
	it('E41: a change refused on its own names its place and statement, with the single refusal, and nothing is written (spec-integrity#UC20.18)', () => {
		const single = refused({ text: 'x.' }, 'R99')
		const r = refusedMany([change('R4', { text: 'changed.' }), change('R99', { text: 'x.' })])
		expect(r).toEqual({
			...single,
			at: 2,
			statement: 'R99',
			outcome: 'change 2 of 2 was refused, so none was written',
		})
	})
	it('E42: a refusal of the check of the result names the changes on the lines of its problems', () => {
		unsettle(FN, 'E1')
		const r = refusedMany([
			change('R4', { text: 'changed.' }),
			change('R6', { addFrom: ['R77'] }),
			change(`${FN}#E1`, { text: 'changed.' }),
		])
		expect(r).toMatchObject({ reason: 'reference', changes: [{ at: 2, statement: 'R6' }] })
		expect(r.message).toBe(refused({ addFrom: ['R77'] }, 'R6').message)
		expect(r.problems).toHaveLength(1)
	})
	it('E42: a problem in no file a change names a statement of names none', () => {
		put(REGISTRY_FILE, '{ no')
		expect(refusedMany([change('R4', { text: 'changed.' })])).toMatchObject({ reason: 'registry', changes: [] })
	})
	it('E43: the changes leave the bytes of every file, the registry among them, as one call each leaves them', () => {
		const changes = [
			change('R4', { text: 'new words.', state: 'approved', record: 'Council said so.', addDecidedBy: DECIDED(1) }),
			change('R4', { removeFrom: ['R1'] }),
			change('R6', { addFrom: ['R2'], why: 'because.' }),
			change(`${FN}#E1`, { addFrom: ['spec#R3'] }),
			change('R6', { addDecidedBy: ['Council 2026-12-26'] }),
			change('R1', { record: 'A hand edit.' }),
			change('R2', { state: 'tentative', addDecidedBy: DECIDED(2) }),
			change('R2', { state: 'decided', addDecidedBy: DECIDED(3) }),
		]
		run({ text: 'a first change.' }, 'R3')
		const start = files()
		const restore = () => {
			rmSync(root, { recursive: true, force: true })
			for (const [path, text] of Object.entries(start)) put(path, text)
		}
		for (const c of changes) expect(updateStatement(root, c, { history: noHistory })).toMatchObject({ updated: true })
		const one = files()
		restore()
		expect(batch(changes)).toMatchObject({ updated: true })
		expect(files()).toEqual(one)
	})
	it('E44: each result has its line, its compact, and its next, read after every change (spec-integrity#R561)', () => {
		run({ text: 'first.', addDecidedBy: DECIDED(1) }, 'R1')
		const r = batch([
			change('R1', { text: 'second.', addDecidedBy: DECIDED(2) }),
			change('R2', { state: 'approved', addDecidedBy: DECIDED(3) }),
			change(`${FN}#E1`, { addFrom: ['spec#R2'] }),
		])
		if (!r.updated) throw new Error(r.message)
		expect(r.results.map((x) => x.at)).toEqual([1, 2, 3])
		expect(r.results[0]?.compact).toContain(`compact ${DESIGN}#R1`)
		expect(r.results[0]?.next).toBeDefined()
		expect(r.results[1]?.compact).toBeUndefined()
		expect(r.results[1]?.next).toBeUndefined()
		for (const x of r.results) expect(get(x.file).split('\n')[x.line - 1]).toContain(`**${x.id}**`)
	})
	it('E45: an empty list is refused', () => {
		expect(refusedMany([])).toMatchObject({ reason: 'usage' })
	})
	it('E39: a failure of the write refuses every change', () => {
		const r = updateStatements(root, [change('R4', { text: 'changed.' })], {
			history: noHistory,
			afterCheck: () => put(DESIGN, `${get(DESIGN)}more.\n`),
		})
		expect(r).toMatchObject({ updated: false, reason: 'changed' })
		expect(get(DESIGN)).not.toContain('changed.')
		expect(maybe(RECORD)).toBeNull()
	})
})

describe('update --batch through rules.mjs (spec-integrity#UC20)', () => {
	const script = join(import.meta.dirname, '../../skills/spec-controller/scripts/rules.mjs')
	const exec = (changes: unknown, ...more: string[]) => {
		writeFileSync(at('changes.json'), typeof changes === 'string' ? changes : JSON.stringify(changes))
		return spawnSync('node', [script, 'update', '--batch', 'changes.json', ...more], { cwd: root, encoding: 'utf8' })
	}

	it('E45: the changes of the file are written and the result printed, and a refusal exits 1', () => {
		const ok = exec([
			{ statement: 'R1', text: 'one.', addDecidedBy: DECIDED() },
			{ statement: DESIGN + '#R2', text: 'two.', record: 'Said so.', addDecidedBy: DECIDED() },
		])
		expect(ok.status).toBe(0)
		expect(JSON.parse(ok.stdout)).toMatchObject({ updated: true, results: [{ at: 1 }, { at: 2 }] })
		expect(get(DESIGN)).toContain('(decided) two.')
		const before = get(DESIGN)
		const bad = exec([
			{ statement: 'R1', text: 'again.', addDecidedBy: DECIDED(2) },
			{ statement: 'R9', text: 'x.' },
		])
		expect(bad.status).toBe(1)
		expect(JSON.parse(bad.stdout)).toMatchObject({ updated: false, at: 2, statement: 'R9', reason: 'missing' })
		expect(get(DESIGN)).toBe(before)
	})
	it('E45: replace and with are fields of a change (E53)', () => {
		put(DESIGN, get(DESIGN).replace('text of R1.\n', 'text of R1.\n\n  More words here.\n'))
		const r = exec([{ statement: 'R1', replace: 'More words', with: 'Fewer words', addDecidedBy: DECIDED() }])
		expect(r.status).toBe(0)
		expect(get(DESIGN)).toContain('  Fewer words here.\n')
	})
	it.each([
		['no JSON', 'nope', 'cannot be read as JSON'],
		['no list', { statement: 'R1' }, 'holds no list of changes'],
		['an empty list', [], 'holds no list of changes'],
		['no statement', [{ text: 'x.' }], 'change 1 of'],
		['an unknown field', [{ statement: 'R1', addfrom: ['R2'] }], 'holds "addfrom", which is no field of an update'],
		['a field of another shape', [{ statement: 'R1', addFrom: 'R2' }], 'not a list of texts'],
		['an entry of another shape', [{ statement: 'R1', entries: [{ key: 'k' }] }], '`key` and `url`'],
	])('E45: a file that holds %s is a usage error and changes nothing', (_, changes, message) => {
		const before = get(DESIGN)
		const r = exec(changes)
		expect(r.status).toBe(2)
		expect(r.stderr).toContain(message)
		expect(get(DESIGN)).toBe(before)
	})
	it('E45: a statement or a change given beside --batch is a usage error', () => {
		const before = get(DESIGN)
		for (const extra of [['R1'], ['--text', 'x.']]) {
			const r = exec([{ statement: 'R1', text: 'x.' }], ...extra)
			expect(r.status).toBe(2)
			expect(r.stderr).toContain('beside it')
		}
		expect(get(DESIGN)).toBe(before)
	})
	it('E46: statements of two projects are a usage error naming both', () => {
		put('sub/package.json', '{}\n')
		put('sub/.agents/spec/README.md', spec('', stmt('R1')))
		const before = get(DESIGN)
		const r = exec([
			{ statement: `${DESIGN}#R1`, text: 'x.' },
			{ statement: `sub/${DESIGN}#R1`, text: 'x.' },
		])
		expect(r.status).toBe(2)
		expect(r.stderr).toContain('2 projects')
		expect(get(DESIGN)).toBe(before)
	})
})

describe('the keys of a comment that SDD does not use (statement.spec.md E32)', () => {
	const sealed = () => put(DESIGN, spec('', stmt('R1'), stmt('R2'), stmt('R5', 'from: R1; seal: 78545d4a', 'derived')))

	it('E32: a rewritten annotation keeps them in one comment', () => {
		sealed()
		expect(run({ addFrom: ['R2'] }, 'R5')).toMatchObject({ updated: true })
		expect(ann('R5')).toBe('<!-- ail from: R1, R2; seal: 78545d4a -->')
	})

	it('E32: a value the library cannot write back is refused, naming the key, and no file changes', () => {
		sealed()
		const before = snapshot()
		const result = run({ why: 'an open { brace, and more' }, 'R5')
		expect(result).toMatchObject({ updated: false })
		expect((result as { message: string }).message).toContain('sdd.why cannot hold')
		expect(snapshot()).toEqual(before)
	})
})

describe('the edge label of a changed E statement (spec-integrity#R567)', () => {
	const graph = (edges: string) => `\n## Decision graph\n\n\`\`\`mermaid\nflowchart TD\n  L([A list])\n${edges}\`\`\`\n`
	const code = (edges: string) =>
		put(FN, spec(IMP, stmt('E1', 'from: spec#R1', 'derived')).replace('\n## Notes', `${graph(edges)}\n## Notes`))
	const OLD = 'L -->|E1: there are some| t[The oldest first]'
	const change = (input: Partial<UpdateInput>) => run({ record: 'x', ...input }, `${FN}#E1`)

	it('E61: a changed text with no edge shows the edge line and says to read it (cyber-sdd#452)', () => {
		code(`  ${OLD}\n`)
		const r = change({ text: 'the newest file is first.' })
		expect(r).toMatchObject({ updated: true, edge: { lines: [OLD] } })
		expect(r.updated && r.edge?.next).toContain('--edge')
	})

	it('E61: with no edge to show, it says to give one', () => {
		code('')
		const r = change({ text: 'the newest file is first.' })
		expect(r).toMatchObject({ updated: true, edge: { lines: [] } })
	})

	it('E60: a chart outside a decision graph section takes no edge (spec-integrity#R567, spec-integrity#R573)', () => {
		put(
			FN,
			spec(IMP, stmt('E1', 'from: spec#R1', 'derived')).replace(
				/## Decision graph[\s\S]*?(?=## Notes)/,
				'## Flow\n\n```mermaid\nflowchart TD\n  L([A list])\n```\n\n',
			),
		)
		expect(refused({ edge: 'L -->|{id}: c| c[C]' }, `${FN}#E1`).message).toContain('holds no chart')
	})

	it('E60: an ID more than one edge defines is refused', () => {
		code('  L -->|E1: a| a[A]\n  L -->|E1: b| b[B]\n')
		const r = change({ edge: 'L -->|{id}: c| c[C]' })
		expect(r).toMatchObject({ updated: false })
		expect(!r.updated && r.message).toContain('on 2 edges')
	})

	it('E60: a start node declared on the replaced line stays declared when the edge restates it (spec-integrity#R567)', () => {
		const two = () =>
			put(
				FN,
				spec(IMP, stmt('E1', 'from: spec#R1', 'derived')).replace(
					'\n## Notes',
					'\n## Decision graph\n\n```mermaid\nflowchart TD\n  V([A]) -->|E1: x| t[y]\n```\n\n```mermaid\nflowchart TD\n  W([B])\n```\n\n## Notes',
				),
			)
		two()
		expect(change({ edge: 'V([A]) -->|{id}: z| t[y]' })).toMatchObject({ updated: true, changes: ['edge'] })
		expect(get(FN)).toContain('  V([A]) -->|E1: z| t[y]\n```')
		expect(change({ edge: 'V([A]) -->|{id}: z| t[y]' })).toMatchObject({ updated: false, reason: 'unchanged' })
		two()
		expect(change({ edge: 'V -->|{id}: z| t[y]' })).toMatchObject({ updated: false, reason: 'form' })
		expect(change({ edge: 'U([A]) -->|{id}: z| t[y]' })).toMatchObject({ updated: false, reason: 'form' })
	})

	it('E60: a given edge takes the place of the one that defines the ID (cyber-sdd#452)', () => {
		code(`  ${OLD}\n`)
		const r = change({ text: 'the newest file is first.', edge: 'L -->|{id}: there are some| t[The newest first]' })
		expect(r).toMatchObject({ updated: true, changes: ['text', 'edge'] })
		expect(r.updated && r.edge).toBeUndefined()
		expect(get(FN)).toContain('  L -->|E1: there are some| t[The newest first]\n')
		expect(get(FN)).not.toContain('oldest')
	})

	it('E60: an edge alone is added when none defines the ID', () => {
		code('')
		expect(change({ edge: 'L -->|{id}: none| n[Nothing]' })).toMatchObject({ updated: true, changes: ['edge'] })
		expect(get(FN)).toContain('  L -->|E1: none| n[Nothing]\n```')
	})

	it('E60: the chart is read without the replaced edge, and an edge off its chart is moved (spec-integrity#R567)', () => {
		const two = (first: string, second: string) =>
			put(
				FN,
				spec(IMP, stmt('E1', 'from: spec#R1', 'derived')).replace(
					'\n## Notes',
					`${graph(first)}\n\`\`\`mermaid\nflowchart TD\n  M([B])\n${second}\`\`\`\n\n## Notes`,
				),
			)
		two('  M -->|E1: x| t[y]\n', '')
		expect(change({ edge: 'M -->|{id}: x| t[y]' })).toMatchObject({ updated: true, changes: ['edge'] })
		expect(get(FN)).toContain('  M([B])\n  M -->|E1: x| t[y]\n```')
		expect(get(FN)).toContain('  L([A list])\n```')
	})

	it('E60: on a spec with one chart the edge stays in its line when it declares its own start node', () => {
		code('  Z([z]) -->|E1: a| b\n')
		expect(change({ edge: 'Z([z]) -->|{id}: c| b' })).toMatchObject({ updated: true })
		expect(get(FN)).toContain('  Z([z]) -->|E1: c| b\n')
	})

	it('E60: the edge it already has, its line ending in spaces, is a change with no effect', () => {
		code(`  ${OLD}  \n`)
		expect(refused({ edge: OLD.replace('E1', '{id}') }, `${FN}#E1`).reason).toBe('unchanged')
	})

	it('E61: a graph with no chart is asked for no edge', () => {
		put(
			FN,
			spec(IMP, stmt('E1', 'from: spec#R1', 'derived')).replace(
				'\n## Notes',
				'\n## Decision graph\n\n- idle: E1\n\n## Notes',
			),
		)
		const r = change({ text: 'the newest file is first.' })
		expect(r).toMatchObject({ updated: true })
		expect(r.updated && r.edge).toBeUndefined()
	})

	it('E59: an edge the update leaves failing the check is named (spec-integrity#R574)', () => {
		code(`  ${OLD}\n  t -->|E2: then| u\n`)
		const r = change({ edge: 'L -->|{id}: none| n[Nothing]' })
		expect(r).toMatchObject({ updated: true, failing: [expect.stringContaining('it starts at t')] })
	})

	it('E60: an edge of a bad form, of no chart, or for a statement that takes none is refused', () => {
		code(`  ${OLD}\n`)
		expect(refused({ edge: 'nonsense {id}' }, `${FN}#E1`).reason).toBe('form')
		expect(refused({ edge: 'Z -->|{id}: none| n' }, `${FN}#E1`).message).toContain('node Z')
		expect(refused({ edge: 'L -->|{id}: none| n' }, `${DESIGN}#R4`).reason).toBe('usage')
		expect(refused({ edge: OLD.replace('E1', '{id}') }, `${FN}#E1`).reason).toBe('unchanged')
		const same = { text: 'the newest file is first.', edge: OLD.replace('E1', '{id}') }
		expect(refused(same, `${FN}#E1`).message).toContain('that edge')
	})

	const reasoned = (edges: string) => {
		code(edges)
		put(FN, get(FN).replace('from: spec#R1', 'from: spec#R1; sdd.why: it was so'))
	}

	it('E60: an edge and a why removed are written in one call (E56)', () => {
		reasoned(`  ${OLD}\n`)
		const r = change({ edge: 'L -->|{id}: none| n[Nothing]', removeWhy: true })
		expect(r).toMatchObject({ updated: true, changes: ['why', 'edge'] })
		expect(get(FN)).toContain('  L -->|E1: none| n[Nothing]\n')
		expect(get(FN)).not.toContain('it was so')
	})

	it('E60: an edge with a why to remove that is not there, or the edge it has, writes neither', () => {
		code(`  ${OLD}\n`)
		expect(refused({ edge: 'L -->|{id}: none| n', removeWhy: true }, `${FN}#E1`).reason).toBe('not-carried')
		reasoned(`  ${OLD}\n`)
		expect(refused({ edge: OLD.replace('E1', '{id}'), removeWhy: true }, `${FN}#E1`).reason).toBe('unchanged')
	})

	it('E60: an edge and a why removed are one change of a batch (E45)', () => {
		reasoned(`  ${OLD}\n`)
		writeFileSync(
			at('changes.json'),
			JSON.stringify([{ statement: `${FN}#E1`, edge: 'L -->|{id}: none| n[Nothing]', removeWhy: true, record: 'x' }]),
		)
		const script = join(import.meta.dirname, '../../skills/spec-controller/scripts/rules.mjs')
		const r = spawnSync('node', [script, 'update', '--batch', 'changes.json'], { cwd: root, encoding: 'utf8' })
		expect(JSON.parse(r.stdout)).toMatchObject({ updated: true, results: [{ changes: ['why', 'edge'] }] })
		expect(get(FN)).toContain('  L -->|E1: none| n[Nothing]\n')
		expect(get(FN)).not.toContain('it was so')
	})

	it('E58: an edge for an ID whose line holds another ID or edge is refused (spec-integrity#R570)', () => {
		const edge = 'L -->|{id}: none| n[Nothing]'
		for (const line of ['L -->|E1, E2: some| t[x]', 'L -->|E1: some| t[x] --> u[y]', 'L & M -->|E1: some| t[x]']) {
			code(`  ${line}\n`)
			expect(refused({ edge }, `${FN}#E1`).message).toContain('another ID or edge')
		}
	})

	it('E61: an accepted departure that no edge defines is asked for none', () => {
		put(FN, spec(IMP, stmt('E1', 'from: spec#R1', 'derived')).replace('text of E1.', 'SHP-25: no.'))
		put(FN, get(FN).replace('\n## Notes', `${graph('')}\n## Notes`))
		const r = change({ text: 'SHP-25: not here.' })
		expect(r).toMatchObject({ updated: true })
		expect(r.updated && r.edge).toBeUndefined()
	})
})
