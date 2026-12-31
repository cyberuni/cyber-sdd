import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { checkProject } from './project.js'
import { REGISTRY_FILE, type Registry } from './registry.js'
import { type RemoveInput, removeStatement } from './statement-remove.js'
import { updateStatement } from './statement-update.js'

let root: string
const at = (path: string) => join(root, path)
const put = (path: string, text: string) => {
	mkdirSync(dirname(at(path)), { recursive: true })
	writeFileSync(at(path), text)
}
const get = (path: string) => readFileSync(at(path), 'utf8')
const maybe = (path: string) => (existsSync(at(path)) ? get(path) : null)
const stmt = (id: string, ann = '', state = 'decided') =>
	`- **${id}** (${state}) text of ${id}.\n  <!-- ail${ann === '' ? '' : ` ${ann}`} -->\n`
const spec = (records: string, ...items: string[]) =>
	`---\nmetadata:\n  ail: "0.1"\n${records}---\n\n# T\n\n## Requirements\n\n${items.join('')}\n## Notes\n\nplain.\n`
const IMP = '  ail.imports.spec: ../.agents/spec/README.md\n'
const DESIGN = '.agents/spec/README.md'
const FN = 'src/a.spec.md'
const RECORD = '.agents/spec/changes.md'
const noHistory = () => []
const registry = (): Registry => JSON.parse(get(REGISTRY_FILE)) as Registry
const retired = (file = DESIGN) => registry().files[file]?.retired ?? []
/** The spec written in the bold form: each ID in bold and no `id` key in any annotation (statement.spec.md E15, E31). */
const boldForm = (text: string) =>
	text
		.replace(/^(\s*- )([A-Z]{1,3}\d+(?:\.\d+)*) \(/gm, '$1**$2** (')
		.replace(/(<!-- ail) id: [A-Z0-9.]+; /g, '$1 ')
		.replace(/(<!-- ail) id: [A-Z0-9.]+ -->/g, '$1 -->')
/** The annotation under the line of a statement, whose ID is bold or bare, or undefined. */
const ann = (id: string, file = DESIGN) => {
	const lines = get(file).split('\n')
	const at = lines.findIndex((l) =>
		new RegExp(`^\\s*- (?:\\*\\*${id.replace('.', '\\.')}\\*\\*|${id.replace('.', '\\.')}) \\(`).test(l),
	)
	return at < 0 ? undefined : /<!--[\s\S]*?-->/.exec(lines[at + 1] ?? '')?.[0]
}
/** The spec of most tests: R4 cites R1, R2 and R3; R5 cites R4; R6 stands alone. */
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
const snapshot = () => ({ design: get(DESIGN), fn: get(FN), registry: maybe(REGISTRY_FILE), record: maybe(RECORD) })
/** The fixtures hold settled statements, which only a Council decision removes. */
const DECIDED = ['Council 2026-01-01 {Q1}']

const run = (input: Partial<RemoveInput>, statement = 'R4') =>
	removeStatement(root, { statement, cwd: root, decidedBy: DECIDED, ...input }, { history: noHistory })
type Refusal = Extract<ReturnType<typeof run>, { done: false }>
type Done = Extract<ReturnType<typeof run>, { done: true }>
/** Asserts a refusal that changed no file. */
const refused = (input: Partial<RemoveInput>, statement = 'R4'): Refusal => {
	const before = snapshot()
	const r = run(input, statement)
	expect(snapshot()).toEqual(before)
	expect(r.done).toBe(false)
	return r as Refusal
}
const done = (input: Partial<RemoveInput>, statement = 'R4'): Done => {
	const r = run(input, statement)
	expect(r).toMatchObject({ done: true })
	return r as Done
}

/** A code spec whose use case, in the form of project-spec R199, cites R2 of the spec through `sdd.serves`. */
const ucSpec = (serves = 'spec#R2') =>
	`---\nmetadata:\n  ail: "0.1"\n${IMP}---\n\n# T\n\n## Use cases\n\n### **UC1** — Keep a note (A1)\n<!-- ail sdd.serves: ${serves} -->\n\n(approved)\n\n- **Trigger:** x.\n`

beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'statement-remove-'))
	put('package.json', '{}\n')
	base()
	put(FN, spec(IMP, stmt('E1', 'from: spec#R4'), stmt('E2', 'from: spec#R1')))
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

describe('remove a statement and repair its citers (spec-integrity#UC21)', () => {
	it('E1: a sdd.decided-by item that cites the statement cites the successor, in a braced group too, and an item that names a decision is left as written', () => {
		put(
			FN,
			spec(
				`${IMP}  ail.imports.repo: https://github.com/o/r\n`,
				stmt('E1', 'sdd.decided-by: spec#R4, repo#388 {Q57}'),
				stmt('E2', 'sdd.decided-by: spec#{R1, R4}'),
				stmt('E3', 'sdd.decided-by: spec#{R4, R6}'),
			),
		)
		const r = done({ successor: 'R6' })
		expect(r.rewritten).toContainEqual(
			expect.objectContaining({ list: 'sdd.decided-by', from: 'spec#R4', to: 'spec#R6' }),
		)
		expect(ann('E1', FN)).toBe('<!-- ail sdd.decided-by: spec#R6, repo#388 {Q57} -->')
		expect(ann('E2', FN)).toBe('<!-- ail sdd.decided-by: spec#{R1, R6} -->')
		expect(ann('E3', FN)).toBe('<!-- ail sdd.decided-by: spec#R6 -->')
		expect(checkProject(root).failures).toEqual([])
	})
	it('E1: the statement, its annotation, and its record entry are gone and its ID is retired, and a citer in the same spec cites the successor', () => {
		put(RECORD, '# Changes\n\n## R4\n\nSource: the Council.\n\n## R6\n\nSource: elsewhere.\n')
		const r = done({ successor: 'R6', record: 'Council said so.' })
		expect(r).toMatchObject({ action: 'removed', id: 'R4', file: DESIGN, registry: 'created' })
		expect(r.rewritten).toContainEqual({ file: DESIGN, line: 18, list: 'sdd.from', from: 'R4', to: 'R6' })
		const design = get(DESIGN)
		expect(design).not.toContain('- R4 (')
		expect(design).not.toContain('ail id: R4;')
		expect(ann('R5')).toBe('<!-- ail from: R6 -->')
		// the removed entry is gone, the citer's entry says what replaced the ID, and the others stay
		const record = get(RECORD)
		expect(record).not.toContain('## R4\n')
		expect(record).toContain('## R6\n\nSource: elsewhere.')
		expect(record).toMatch(
			/## R5\n\nCouncil said so\. R4 was removed through the command and replaced by \.agents\/spec\/README\.md#R6: sdd\.from R4 became R6\.\n/,
		)
		expect(retired()).toEqual(['R4'])
		expect(checkProject(root).failures).toEqual([])
	})
	it('E1: a statement in the bold form is removed, and a citer in the bold form cites the successor with no id key', () => {
		put(DESIGN, boldForm(get(DESIGN)))
		done({ successor: 'R6' })
		expect(get(DESIGN)).not.toContain('R4**')
		expect(get(DESIGN)).toContain('- **R5** (derived) text of R5.')
		expect(ann('R5')).toBe('<!-- ail from: R6 -->')
		expect(checkProject(root).failures).toEqual([])
	})
	it('E2: a citer in a code spec cites the successor through its key, and one in another spec gets its entry when it declares none', () => {
		put('src/b.spec.md', spec('', stmt('E1')))
		put('src/c.spec.md', spec('', stmt('E1', 'from: ../src/b.spec.md#E1', 'derived')))
		// the citing file declares no key for the successor's file: an entry is added (R473)
		put(FN, spec(IMP, stmt('E1', 'from: spec#R4; sdd.serves: spec#R4'), stmt('E2', 'from: spec#R1')))
		const r = done({ successor: '../src/b.spec.md#E1', cwd: at('.agents') })
		expect(r.entries).toEqual([
			{ file: DESIGN, record: 'imports', key: 'b', reference: '../../src/b.spec.md' },
			{ file: FN, record: 'imports', key: 'b', reference: './b.spec.md' },
		])
		expect(ann('E1', FN)).toBe('<!-- ail from: b#E1; sdd.serves: b#E1 -->')
		expect(get(FN)).toContain('  ail.imports.spec: ../.agents/spec/README.md\n  ail.imports.b: ./b.spec.md\n')
		expect(ann('R5')).toBe('<!-- ail from: b#E1 -->')
		expect(checkProject(root).failures).toEqual([])
	})
	it('E23: the evidence and the reason of a removal are kept in the record entry of the successor, though nothing cited the statement', () => {
		base()
		done({ successor: 'R1', record: 'The scheduler cannot trigger on push.', reason: 'conflicts with R1' }, 'R6')
		const record = get(RECORD)
		expect(record).toMatch(/^## R1\n/m)
		expect(record).toContain('The scheduler cannot trigger on push.')
		expect(record).toContain('(conflicts with R1)')
		expect(record).not.toMatch(/^## R6$/m)
	})

	it('E23: a removal with a successor and no evidence or reason adds nothing to the successor when nothing cited the statement', () => {
		base()
		done({ successor: 'R1' }, 'R6')
		expect(maybe(RECORD) ?? '').not.toContain('R6')
	})

	it('E3: with no successor and nothing citing it, the statement is removed and its ID retired, and no citing item is dropped', () => {
		put(DESIGN, spec('', stmt('R1'), stmt('R2', 'from: R1', 'derived'), stmt('R3')))
		put(FN, spec(IMP, stmt('E1')))
		const r = run({ successor: 'none' }, 'R2')
		expect(r).toMatchObject({ done: true, action: 'removed', id: 'R2' })
		expect(get(DESIGN)).not.toContain('R2')
		expect(retired()).toEqual(['R2'])
		expect(checkProject(root).failures).toEqual([])
		// a statement nothing cites but the one that removes it: R1 is cited by nothing now
		expect(run({ successor: 'none' }, 'R1')).toMatchObject({ done: true })
	})
	it('E4: with no successor and a citer, the statement is marked with its reason, keeps its state, and every citer is named and left as it was', () => {
		const before = snapshot()
		const r = run({ successor: 'none', reason: 'no longer needed' })
		expect(r).toMatchObject({ done: true, action: 'marked', reason: 'no longer needed' })
		expect((r as Done).citers).toEqual([
			{ kind: 'statement', citer: 'R5', file: DESIGN, line: 18, list: 'sdd.from' },
			{ kind: 'statement', citer: 'E1', file: FN, line: 11, list: 'sdd.from' },
		])
		expect(get(FN)).toBe(before.fn)
		expect(ann('R4')).toBe('<!-- ail from: R1, R2; sdd.serves: R3; sdd.removing: no longer needed -->')
		expect(get(DESIGN)).toContain('- **R4** (derived) text of R4.')
		expect(get(RECORD)).toContain('Marked to be removed through the command (sdd.removing: no longer needed)')
		expect(retired()).toEqual([])
		// a reason is needed, and it is one line of free text that holds no `;` and no `-->`
		put(DESIGN, before.design)
		expect(refused({ successor: 'none' }).reason).toBe('usage')
		for (const reason of ['', '  ', 'a; b', 'x --> y', 'two\nlines'])
			expect(refused({ successor: 'none', reason }).reason).toBe('usage')
		expect(checkProject(root).failures).toEqual([])
	})
	it('E5: a removal with no successor of a marked statement that is still cited refuses and names each citer, and a second removal completes once nothing cites it', () => {
		expect(run({ successor: 'none', reason: 'gone' })).toMatchObject({ action: 'marked' })
		const r = refused({ successor: 'none' })
		expect(r).toMatchObject({ reason: 'cited' })
		expect(r.citers?.map((c) => c.citer)).toEqual(['R5', 'E1'])
		expect(r.message).toContain('stays marked')
		expect(get(DESIGN)).toContain('sdd.removing: gone')
		// the agent repairs each citer, then the second removal completes it
		put(DESIGN, get(DESIGN).replace('from: R4', 'from: R6'))
		put(FN, spec(IMP, stmt('E1', 'from: spec#R6'), stmt('E2', 'from: spec#R1')))
		expect(run({ successor: 'none' })).toMatchObject({ done: true, action: 'removed' })
		expect(get(DESIGN)).not.toContain('R4 (')
		expect(retired()).toEqual(['R4'])
		expect(checkProject(root).failures).toEqual([])
	})
	it('E6: the agent keeps a marked statement: the mark goes, and its ID, state, and citers stay', () => {
		expect(run({ successor: 'none', reason: 'gone' })).toMatchObject({ action: 'marked' })
		expect(run({ keep: true })).toMatchObject({ done: true, action: 'kept', id: 'R4' })
		expect(ann('R4')).toBe('<!-- ail from: R1, R2; sdd.serves: R3 -->')
		expect(get(DESIGN)).toContain('- **R4** (derived) text of R4.')
		expect(ann('R5')).toBe('<!-- ail from: R4 -->')
		expect(get(RECORD)).toContain('Kept through the command')
		// a statement that is not marked is not kept
		expect(refused({ keep: true }).reason).toBe('not-marked')
		expect(refused({ keep: true, successor: 'R6' }).reason).toBe('usage')
		expect(checkProject(root).failures).toEqual([])
	})
	it('E7: a successor that does not resolve, is the statement itself, is retired, or names nothing on the command line is refused', () => {
		expect(refused({ successor: 'R99' }).reason).toBe('successor')
		expect(refused({ successor: 'R4' }).reason).toBe('successor')
		expect(refused({ successor: `${DESIGN}#R4` }).message).toContain('its own successor')
		expect(refused({ successor: 'spec#R6' }).reason).toBe('key-name')
		expect(refused({}).reason).toBe('usage')
		// a successor that was itself removed
		expect(run({ successor: 'R6' }, 'R5')).toMatchObject({ done: true })
		const r = refused({ successor: 'R5' })
		expect(r.reason).toBe('successor')
		expect(r.message).toContain('R5 names no statement')
		// a successor that more than one statement holds
		put(FN, spec(IMP, stmt('R6'), stmt('E1', 'from: spec#R4')))
		const amb = refused({ successor: 'R6' })
		expect(amb).toMatchObject({ reason: 'ambiguous' })
		expect(amb.candidates).toHaveLength(2)
		expect(run({ successor: `${DESIGN}#R6` })).toMatchObject({ done: true })
	})
	it('E8: a successor marked to be removed is refused with its mark named, and a successor that cites the statement is refused', () => {
		put(DESIGN, spec('', stmt('R1'), stmt('R2', 'sdd.removing: gone soon'), stmt('R3', 'from: R1', 'derived')))
		const r = refused({ successor: 'R2' }, 'R1')
		expect(r).toMatchObject({ reason: 'marked-successor' })
		expect(r.message).toContain('gone soon')
		expect(r.item).toContain('R2')
		// R3 would cite itself once R1 is replaced by it
		const self = refused({ successor: 'R3' }, 'R1')
		expect(self).toMatchObject({ reason: 'reference' })
		expect(self.message).toContain('cites R1 itself')
	})
	it('E9: a statement that does not exist, a key name, an ambiguous bare ID, and a line with no ID are refused and name what is wrong', () => {
		expect(refused({ successor: 'R6' }, 'R99')).toMatchObject({ reason: 'missing' })
		expect(refused({ successor: 'R6' }, 'spec#R4').reason).toBe('key-name')
		expect(refused({ successor: 'R6' }, '.agents/nothing.md#R4').reason).toBe('missing')
		put(FN, spec(IMP, stmt('R4'), stmt('E1')))
		const amb = refused({ successor: 'R6' }, 'R4')
		expect(amb).toMatchObject({ reason: 'ambiguous' })
		expect(amb.candidates).toHaveLength(2)
		expect(refused({ successor: 'R6' }, 'R1 Trigger').reason).toBe('missing')
		// named by its path, it is removed
		expect(run({ successor: 'R6' }, `${FN}#R4`)).toMatchObject({ done: true, id: 'R4', file: FN })
	})
	describe('a statement deleted from its file by hand', () => {
		/** Deletes a statement's line and annotation from the spec, as a hand edit does. */
		const byHand = (id: string) =>
			put(DESIGN, get(DESIGN).replace(new RegExp(`- \\*\\*${id}\\*\\* \\([^\\n]*\\n[^\\n]*\\n`), ''))
		const ENTRIES = '# Changes\n\n## R4\n\nSource: the Council.\n\n## R6\n\nSource: elsewhere.\n'

		it('E24: its record entry is dropped and its ID retired when nothing cites it, and a second removal finds nothing', () => {
			put(RECORD, '# Changes\n\n## R5\n\nSource: x.\n\n## R6\n\nSource: elsewhere.\n')
			run({ successor: 'none' }, 'R6') // creates the registry
			byHand('R5')
			const design = get(DESIGN)
			const r = done({ successor: 'none', record: 'The Council deleted it.' }, `${DESIGN}#R5`)
			expect(r).toMatchObject({ action: 'removed', id: 'R5', file: DESIGN, registry: 'updated' })
			expect(r.line).toBeUndefined()
			expect(get(RECORD)).not.toContain('## R5')
			expect(get(DESIGN)).toBe(design)
			expect(retired()).toContain('R5')
			expect(refused({ successor: 'none' }, `${DESIGN}#R5`).reason).toBe('missing')
		})
		it('E24: with a successor each citer is rewritten to it and its entry says so, named by its path or by its bare ID', () => {
			put(RECORD, ENTRIES)
			byHand('R4')
			const r = done({ successor: 'R6' }, 'R4')
			expect(r.rewritten.map((x) => `${x.file} ${x.from} ${x.to}`)).toEqual([
				`${DESIGN} R4 R6`,
				`${FN} spec#R4 spec#R6`,
			])
			expect(get(RECORD)).not.toContain('## R4\n')
			expect(get(RECORD)).toMatch(/## R5\n\nR4 was removed through the command and replaced by/)
			expect(ann('R5')).toContain('from: R6')
			expect(checkProject(root).failures).toEqual([])
		})
		it('E24: with none and a citer it is refused, each citer named and nothing written, and completes once they are repaired', () => {
			put(RECORD, ENTRIES)
			byHand('R4')
			const r = refused({ successor: 'none', reason: 'gone' }, `${DESIGN}#R4`)
			expect(r.reason).toBe('cited')
			expect(r.citers?.map((c) => c.citer)).toEqual(['R5', 'E1'])
			for (const [file, item] of [
				[`${DESIGN}#R5`, 'R4'],
				[`${FN}#E1`, 'spec#R4'],
			] as const)
				expect(
					updateStatement(
						root,
						{ statement: file, cwd: root, removeFrom: [item], addFrom: [item.replace('R4', 'R1')] },
						{ history: noHistory },
					),
				).toMatchObject({ updated: true })
			done({ successor: 'none' }, `${DESIGN}#R4`)
			expect(get(RECORD)).not.toContain('## R4\n')
			expect(checkProject(root).failures).toEqual([])
		})
		it('E24: a registry value with no record entry is enough, and the ID is retired', () => {
			run({ successor: 'none' }, 'R6')
			byHand('R5')
			expect(done({ successor: 'none' }, 'R5')).toMatchObject({ action: 'removed', files: [], registry: 'updated' })
			expect(retired()).toContain('R5')
		})
		it('E24: keeping it is refused, and so is a bare ID that several files still record', () => {
			put(RECORD, ENTRIES)
			byHand('R4')
			expect(refused({ keep: true }, `${DESIGN}#R4`).reason).toBe('missing')
			put('src/a.changes.md', '# Changes\n\n## R4\n\nSource: x.\n')
			expect(refused({ successor: 'R6' }, 'R4').reason).toBe('ambiguous')
		})
	})
	it('E10: a use case that holds extensions, or a statement that holds others, is refused and names what it holds', () => {
		const uc =
			'### **UC1** — Do it (A1)\n<!-- ail from: R1 -->\n\n(derived)\n\n- Extensions:\n  - **UC1.1** (derived) one.\n    <!-- ail from: R1 -->\n  - **UC1.2** (derived) two.\n    <!-- ail from: R1 -->\n\n### Next\n\n'
		put(DESIGN, `${spec('', stmt('R1'))}\n## Use cases\n\n${uc}`)
		const r = refused({ successor: 'none' }, 'UC1')
		expect(r).toMatchObject({ reason: 'holds', item: 'UC1.1, UC1.2' })
		expect(r.message).toContain('UC1.1, UC1.2')
		// an extension alone is removed
		expect(run({ successor: 'none' }, 'UC1.2')).toMatchObject({ done: true })
		expect(get(DESIGN)).not.toContain('UC1.2')
		// a bullet that holds a nested statement
		put(FN, spec(IMP, stmt('E9')))
		put(DESIGN, spec('', '- **R1** (decided) outer.\n  - **R2** (decided) inner.\n    <!-- ail -->\n  <!-- ail -->\n'))
		const nested = refused({ successor: 'none' }, 'R1')
		expect(nested).toMatchObject({ reason: 'holds', item: 'R2' })
	})
	it('E11: a range that ends on the removed ID is refused and named, and one that spans it is left as it is', () => {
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
				stmt('R7', 'from: R1..R5', 'derived'),
			),
		)
		const end = refused({ successor: 'R6' }, 'R5')
		expect(end).toMatchObject({ reason: 'range', item: 'R1..R5' })
		expect(refused({ successor: 'none', reason: 'x' }, 'R1')).toMatchObject({ reason: 'range' })
		// inside the range without being an end: nothing to rewrite, and no citer
		expect(run({ successor: 'none' }, 'R3')).toMatchObject({ done: true, action: 'removed' })
		expect(ann('R7')).toBe('<!-- ail from: R1..R5 -->')
		expect(checkProject(root).failures).toEqual([])
		// a braced group names the range as written
		put(DESIGN, spec('', stmt('R1'), stmt('R2'), stmt('R3'), stmt('R4'), stmt('R5'), stmt('R6')))
		put(FN, spec(IMP, stmt('E1', 'from: spec#{R1..R5, R6}', 'derived')))
		expect(refused({ successor: 'R6' }, 'R5').item).toBe('spec#{R1..R5}')
	})
	it('E12: a list that already holds the successor keeps it once, as it held it, and the record paragraph names the item dropped', () => {
		put(
			DESIGN,
			spec('', stmt('R1'), stmt('R2'), stmt('R3', 'from: R1, R2', 'derived'), stmt('R4', 'from: R2, R1', 'derived')),
		)
		put(
			FN,
			spec(
				IMP,
				stmt('E1', 'from: spec#{R1, R2}', 'derived'),
				stmt('E2', 'from: spec#R2, spec#R1', 'derived'),
				stmt('E3', 'from: spec#R1; sdd.serves: spec#R2'),
				stmt('E4', 'from: spec#R1, ../.agents/spec/README.md#R2', 'derived'),
			),
		)
		// R1 removed with R2 as its successor
		const r = done({ successor: 'R2' }, 'R1')
		expect(r.dropped).toEqual([])
		expect(ann('R3')).toBe('<!-- ail from: R2 -->')
		expect(ann('R4')).toBe('<!-- ail from: R2 -->')
		expect(ann('E1', FN)).toBe('<!-- ail from: spec#R2 -->')
		expect(ann('E2', FN)).toBe('<!-- ail from: spec#R2 -->')
		expect(ann('E3', FN)).toBe('<!-- ail from: spec#R2; sdd.serves: spec#R2 -->')
		expect(ann('E4', FN)).toBe('<!-- ail from: ../.agents/spec/README.md#R2 -->')
		expect(get(RECORD)).toContain(
			'## R3\n\nR1 was removed through the command and replaced by .agents/spec/README.md#R2: sdd.from R1 dropped, the list already held R2.',
		)
		expect(checkProject(root).failures).toEqual([])
	})
	it('E13: an item keeps its place while it names an item of the file its group names, and a successor of another file joins its key group', () => {
		put('src/b.spec.md', spec('', stmt('E1'), stmt('E2')))
		put(
			FN,
			spec(
				`${IMP}  ail.imports.b: ./b.spec.md\n`,
				stmt('E1', 'from: spec#{R1, R4}, b#E1', 'derived'),
				stmt('E2', 'from: R9'),
			).replace('R9', 'spec#R3'),
		)
		// R4 replaced by R6 of the same file: in place
		expect(done({ successor: 'R6' }).rewritten).toContainEqual({
			file: FN,
			line: 12,
			list: 'sdd.from',
			from: 'spec#R4',
			to: 'spec#R6',
		})
		expect(ann('E1', FN)).toBe('<!-- ail from: spec#{R1, R6}, b#E1 -->')
		// R6 replaced by b's E2: it leaves its group and joins the group of its own key
		const r = done({ successor: 'src/b.spec.md#E2' }, 'R6')
		expect(r.rewritten).toContainEqual({ file: FN, line: 12, list: 'sdd.from', from: 'spec#R6', to: 'b#E2' })
		expect(ann('E1', FN)).toBe('<!-- ail from: spec#R1, b#{E1, E2} -->')
		expect(checkProject(root).failures).toEqual([])
	})
	it('E14: a realization key goes with the statement, its edge lines are not citers, edge lines elsewhere cite the successor once, and the verdicts row goes', () => {
		const realization = (...sections: string[]) =>
			`---\nmetadata:\n  ail: "0.1"\n  ail.implements.spec: ./README.md\n---\n\n# Realization\n\n${sections.join('\n')}`
		put(
			'.agents/spec/realization.md',
			realization(
				'## R4\n\n- **R4.1** (derived) one.\n  <!-- ail from: R4, ../../src/a.spec.md -->\n',
				'## R5\n\n- **R5.1** (derived) two.\n  <!-- ail from: R5, R4, R6 -->\n- **R5.2** (derived) three.\n  <!-- ail from: R4, ../../src/a.spec.md -->\n',
				'## R6\n\n- **R6.1** (derived) six.\n  <!-- ail from: R6 -->\n',
				'## Untraced\n\n- R3\n',
			),
		)
		put(
			'.agents/spec/verdicts.md',
			'# Verdicts\n\n| Criterion | Verdict |\n| --- | --- |\n| R4 | holds |\n| R6 | holds |\n\n## Coverage marks\n\n| Criterion | Mark |\n| --- | --- |\n| R4 | thin |\n',
		)
		put(RECORD, '# Changes\n\n## R6\n\nSource: kept.\n')
		const r = done({ successor: 'R6' })
		const real = get('.agents/spec/realization.md')
		expect(real).not.toContain('## R4')
		expect(real).not.toContain('R4.1')
		expect(real).toContain('## R5')
		// the list that held the successor keeps it once, and the one that did not has it in R4's place
		expect(real).toContain('<!-- ail from: R5, R6 -->')
		expect(real).toContain('<!-- ail from: R6, ../../src/a.spec.md -->')
		expect(get('.agents/spec/verdicts.md')).toBe(
			'# Verdicts\n\n| Criterion | Verdict |\n| --- | --- |\n| R6 | holds |\n\n## Coverage marks\n\n| Criterion | Mark |\n| --- | --- |\n',
		)
		expect(r.dropped).toEqual([
			'the verdicts row of R4 in .agents/spec/verdicts.md',
			'the verdicts row of R4 in .agents/spec/verdicts.md',
			'the realization key R4 in .agents/spec/realization.md',
			'the annotation item R4 of .agents/spec/realization.md:16',
		])
		// the successor's record entry names what was dropped (R369), the citing edge line's what replaced it
		expect(get(RECORD)).toMatch(/## R6\n\nSource: kept\.\n\nRemoving R4 .*dropped the verdicts row of R4/)
		expect(get(RECORD)).toContain('## R5.2\n\nR4 was removed through the command and replaced by')
		// its Untraced line goes with a criterion that has no section
		expect(run({ successor: 'none' }, 'R3')).toMatchObject({ done: true })
		expect(get('.agents/spec/realization.md')).not.toContain('- R3')
		expect(checkProject(root).failures).toEqual([])
	})
	it('E15: the edge lines of its own realization section do not count as citers, and go with the statement when it has no successor', () => {
		put(DESIGN, spec('', stmt('R1'), stmt('R2', 'from: R1', 'derived')))
		put(FN, spec(IMP, stmt('E1')))
		put(
			'.agents/spec/realization.md',
			'---\nmetadata:\n  ail: "0.1"\n  ail.implements.spec: ./README.md\n---\n\n# R\n\n## R1\n\n- **R1.1** (derived) edge.\n  <!-- ail from: R1 -->\n\n## R2\n\n- **R2.1** (derived) edge.\n  <!-- ail from: R2, R1 -->\n',
		)
		put('.agents/spec/verdicts.md', '# V\n\n| Criterion | Verdict |\n| --- | --- |\n| R1 | holds |\n')
		// an edge line of another section that cites it counts: the statement is marked
		expect(run({ successor: 'none', reason: 'x' }, 'R1')).toMatchObject({ action: 'marked' })
		expect(run({ keep: true }, 'R1')).toMatchObject({ action: 'kept' })
		// R2 is cited by its own edge only
		expect(run({ successor: 'none' }, 'R2')).toMatchObject({ action: 'removed' })
		const real = get('.agents/spec/realization.md')
		expect(real).not.toContain('R2.1')
		expect(real).toContain('R1.1')
		expect(get('.agents/spec/verdicts.md')).toContain('| R1 | holds |')
		expect(checkProject(root).failures).toEqual([])
	})
	it('E16: a test name that cites the statement cites the successor, named once, and counts as a citer when there is no successor; a range in a name is not read', () => {
		put(
			FN,
			`---\ntests:\n  - a.test.ts\nmetadata:\n  ail: "0.1"\n${IMP}---\n\n# T\n\n${stmt('E1')}${stmt('E2')}${stmt('E3')}${stmt('E10')}`,
		)
		put(
			'src/a.test.ts',
			[
				"describe('a', () => {",
				"  it('E1: does it', () => {})",
				"  it('E1, E2: does both', () => {})",
				"  it('E3 and E2: other', () => {})",
				"  it('E10: another', () => {})",
				"  it('E1..E3: a range is not read', () => {})",
				'})',
				'',
			].join('\n'),
		)
		// a code spec's own ID in a test name is a citer
		const r = run({ successor: 'none', reason: 'x' }, `${FN}#E1`) as Done
		expect(r).toMatchObject({ action: 'marked' })
		expect(r.citers).toEqual([
			{ kind: 'test-name', citer: 'E1: does it', file: 'src/a.test.ts', line: 2, list: 'test name' },
			{ kind: 'test-name', citer: 'E1, E2: does both', file: 'src/a.test.ts', line: 3, list: 'test name' },
		])
		expect(run({ keep: true }, `${FN}#E1`)).toMatchObject({ action: 'kept' })
		const ok = done({ successor: 'E2' }, `${FN}#E1`)
		expect(ok.rewritten).toEqual([
			{ file: 'src/a.test.ts', line: 2, list: 'test name', from: 'E1', to: 'E2' },
			{ file: 'src/a.test.ts', line: 3, list: 'test name', from: 'E1', to: '' },
		])
		expect(get('src/a.test.ts')).toBe(
			[
				"describe('a', () => {",
				"  it('E2: does it', () => {})",
				"  it('E2: does both', () => {})",
				"  it('E3 and E2: other', () => {})",
				"  it('E10: another', () => {})",
				"  it('E1..E3: a range is not read', () => {})",
				'})',
				'',
			].join('\n'),
		)
		expect(ok.dropped).toContain('the test-name item E1 of src/a.test.ts:3')
		expect(get('src/a.changes.md')).toContain('Removing E1')
		expect(checkProject(root).failures).toEqual([])
	})
	it('E17: the decision-graph edge label that defines an E ID of a code spec goes with it', () => {
		put(
			FN,
			`---\nmetadata:\n  ail: "0.1"\n${IMP}---\n\n# T\n\n## Decision graph\n\n\`\`\`mermaid\nflowchart TD\n  U([Do it])\n  U -->|E1: one| o1[One]\n  U -->|E2: two| o2[Two]\n\`\`\`\n\n${stmt('E1')}${stmt('E2')}`,
		)
		done({ successor: 'none' }, `${FN}#E2`)
		expect(get(FN)).toContain('U -->|E1: one| o1[One]')
		expect(get(FN)).not.toContain('E2')
		expect(retired(FN)).toEqual(['E2'])
	})
	it('E17: the row of a decision graph written as a table goes with the statement it names', () => {
		put(
			FN,
			`---\nmetadata:\n  ail: "0.1"\n${IMP}---\n\n# T\n\n## Decision graph\n\n| Edge | When |\n| --- | --- |\n| E1 | one |\n| **E2** | two |\n\n## Rest\n\n${stmt('E1')}${stmt('E2')}`,
		)
		done({ successor: 'none' }, `${FN}#E2`)
		expect(get(FN)).toContain('| E1 | one |')
		expect(get(FN)).not.toContain('E2')
		expect(checkProject(root).failures).toEqual([])
	})
	const codeGraph = (graph: string, items: string) =>
		`---\nmetadata:\n  ail: "0.1"\n${IMP}---\n\n# T\n\n## Decision graph\n\n${graph}\n\n## Rest\n\n${items}`
	const chartOf = (...lines: string[]) => `\`\`\`mermaid\nflowchart TD\n${lines.map((l) => `  ${l}\n`).join('')}\`\`\``

	it('E17: every edge form that defines the ID goes, an extension ID too, and a shared label keeps its other IDs', () => {
		const graph = chartOf(
			'U([Do it]) -->|E1, E2.1: one| o1[E2.1 kept]',
			'U -.->|E2.1: two| o2[y]',
			'U ==>|E2.1: three| o3[y]',
			'U -- E2.1: four --> o4[y]',
			'U -->|"E2.1: five"| o5[y]',
		)
		put(
			FN,
			codeGraph(`${graph}\n\n| Edge | When |\n| --- | --- |\n| E2.1 | six |\n| E1 | E2.1 |`, stmt('E1') + stmt('E2.1')),
		)
		done({ successor: 'none' }, `${FN}#E2.1`)
		expect(get(FN)).toContain('  U([Do it]) -->|E1: one| o1[E2.1 kept]\n```')
		expect(get(FN)).not.toMatch(/o[2-5]\[y\]|six/)
		expect(get(FN)).toContain('| E1 | E2.1 |')
	})

	it('E27: a defining line that holds another edge refuses the removal (spec-integrity#R576)', () => {
		put(FN, codeGraph(chartOf('U([A]) -->|E2: x| o2[y] --> p[z]'), stmt('E2')))
		const before = snapshot()
		const r = run({ successor: 'none' }, `${FN}#E2`)
		expect(r).toMatchObject({ done: false, reason: 'form' })
		expect(snapshot()).toEqual(before)
	})

	it('E28: an edge the removal leaves failing the check is named (spec-integrity#R574)', () => {
		put(FN, codeGraph(chartOf('U([A])', 'U -->|E2: x| o2[y]', 'o2 -->|E3: z| o3[w]'), stmt('E2') + stmt('E3')))
		const r = done({ successor: 'none' }, `${FN}#E2`)
		expect(r.failing).toEqual([expect.stringContaining('o2 -->|E3: z| o3[w]: it starts at o2')])
	})

	it('E28: the edge the removal breaks is named, not one of the same start node that already failed', () => {
		const graph = `${chartOf('V([A])', 'V -->|E2: x| t[y]', 't -->|E3: z| w')}\n\n${chartOf('U([A])', 'U --> q', 't -->|E4: k| q')}`
		put(FN, codeGraph(graph, stmt('E2') + stmt('E3') + stmt('E4')))
		const r = done({ successor: 'none' }, `${FN}#E2`)
		expect(r.failing).toEqual([expect.stringContaining('t -->|E3: z| w: it starts at t')])
	})

	it("E17: a node's words are no label", () => {
		put(FN, codeGraph(chartOf('V[see -- E2] -->|E3: x| b', 'V -->|E2: x| c'), stmt('E2') + stmt('E3')))
		done({ successor: 'none' }, `${FN}#E2`)
		expect(get(FN)).toContain('  V[see -- E2] -->|E3: x| b\n```')
	})

	it('E29: a state-list item that names the statement is left, and the command says to edit it (spec-integrity#R573)', () => {
		put(FN, codeGraph('- idle to busy: E2', stmt('E2')))
		const r = done({ successor: 'none' }, `${FN}#E2`)
		expect(get(FN)).toContain('- idle to busy: E2')
		expect(r.toEdit).toEqual([expect.stringContaining('state-list item')])
	})

	it('E10: the field bullets of a use case that carry no state go with it, and other text stays', () => {
		put(
			DESIGN,
			`---\nmetadata:\n  ail: "0.1"\n---\n\n# T\n\n## Use cases\n\n### **UC1** — One (A1)\n\n<!-- ail -->\n\n(decided)\n\n- **Trigger:** go.\n\n### **UC2** — Two (A1)\n\n<!-- ail -->\n\n(decided)\n\n- **Trigger:** leave.\n- **Success:** left,\n  all of it.\n\nA note.\n`,
		)
		done({ successor: 'none' }, `${DESIGN}#UC2`)
		expect(get(DESIGN)).toContain('- **Trigger:** go.')
		expect(get(DESIGN)).toContain('A note.')
		expect(get(DESIGN)).not.toMatch(/leave|left|all of it/)
		// its state line goes with it, and the other use case keeps its own
		expect(get(DESIGN).match(/^\(decided\)$/gm)).toHaveLength(1)
	})
	it('E18: a file another writer changed after it was read stops the write, which names it and writes none', () => {
		const before = snapshot()
		const r = removeStatement(
			root,
			{ statement: 'R4', cwd: root, successor: 'R6' },
			{ history: noHistory, afterCheck: () => put(FN, `${get(FN)}\nchanged\n`) },
		)
		expect(r).toMatchObject({ done: false, reason: 'changed' })
		expect(r.done === false && r.message).toContain('src/a.spec.md changed since it was read')
		expect(get(DESIGN)).toBe(before.design)
		expect(existsSync(at(RECORD))).toBe(false)
	})
	it('E19: a failure found before the writes leaves every file, and one during them is reported with the files written', () => {
		// before: a registry that cannot be read refuses the command and names it
		put(REGISTRY_FILE, '{not json')
		const reg = refused({ successor: 'R6' })
		expect(reg).toMatchObject({ reason: 'registry' })
		expect(reg.message).toContain('registry.json')
		rmSync(at(REGISTRY_FILE))
		// during: the second write fails; the first is not undone and is named
		base()
		rmSync(at(REGISTRY_FILE), { force: true })
		let n = 0
		const r = removeStatement(
			root,
			{ statement: 'R4', cwd: root, successor: 'R6' },
			{
				history: noHistory,
				write: (p, t) => {
					if (++n === 2) throw new Error('disk full')
					writeFileSync(p, t)
				},
			},
		)
		expect(r).toMatchObject({ done: false, reason: 'partial-write' })
		expect(r.done === false && r.written).toHaveLength(1)
		expect(r.done === false && r.message).toContain('not undone')
	})
	it('E21: a successor whose derived entry key equals a key the citing file holds is refused as a key collision, the entries named, nothing written (spec-integrity#R498)', () => {
		put('src/b.spec.md', spec('', stmt('E1')))
		put(FN, spec(`${IMP}  ail.imports.b: ./other.spec.md\n`, stmt('E1', 'from: spec#R4'), stmt('E2', 'from: spec#R1')))
		const r = refused({ successor: '../src/b.spec.md#E1', cwd: at('.agents') })
		expect(r.reason).toBe('key-collision')
		expect(r.message).toContain('R498')
		expect(r.message).not.toContain('b-2')
	})
	it('E25: a settled statement is removed only on a decision of the Council', () => {
		const before = get(DESIGN)
		const settled = before.replace(/\*\*R4\*\* \(\w+\)/, '**R4** (decided)')
		put(DESIGN, settled)
		const r = run({ successor: 'none', reason: 'gone', decidedBy: [] })
		expect(r).toMatchObject({ done: false, reason: 'settled' })
		expect((r as { message: string }).message).toContain('--decided-by')
		expect(get(DESIGN)).toBe(settled)
		const done = run({ successor: 'none', reason: 'gone' })
		expect(done, JSON.stringify(done)).toMatchObject({ done: true })
	})
	describe('a statement that a review holds a finding to answer on', () => {
		const VERDICTS = '.agents/spec/verdicts.md'
		/** The review row of the spec, with what its last reading left. */
		const review = (left: string, closing = '') =>
			put(
				VERDICTS,
				`# Verdicts: spec\n\n| Criterion | Verdict | Judged | Date | Commit | Reason | Inputs |\n| --- | --- | --- | --- | --- | --- | --- |\n\n## Review rounds\n\n| Spec | Findings | Left | Judge | Closing |\n| --- | --- | --- | --- | --- |\n| README.md | 1 | ${left} | haiku | ${closing} |\n`,
			)
		const drop = { successor: 'none', decidedBy: [] }
		beforeEach(() => put(DESIGN, spec('', stmt('R1'), stmt('R5', '', 'assumed'), stmt('R10', '', 'assumed'))))

		it('E26: it is not removed, and the refusal gives the finding and what to do instead', () => {
			for (const label of ['case', 'data-case', 'fault']) {
				review(`[${label}] R1, R5: C4 names no bound`)
				const r = refused(drop, 'R5')
				expect(r).toMatchObject({ reason: 'finding', item: '"R1, R5: C4 names no bound"' })
				for (const way of ['exact with update', '--successor', '--unneeded']) expect(r.message).toContain(way)
				expect(r.message).not.toContain('waits for the Council')
			}
		})
		it('E26: it is not removed on words the finding does not say', () => {
			review('[case] R5: C4 names no bound; [case] R10: C6 no goal needs it')
			// The last three are in it, and quote nothing of what it says.
			for (const unneeded of ['no goal needs it', ' ', 'R5: C4 names', 'C4', 'no bound'])
				expect(refused({ ...drop, unneeded }, 'R5')).toMatchObject({ reason: 'finding' })
			expect(refused({ ...drop, unneeded: 'no goal needs it' }, 'R5').message).toContain('says "no goal needs it"')
		})
		it('E26: it is removed when the call names the statement that keeps its outcome', () => {
			review('[case] R5: C3 says what R1 says')
			expect(done({ ...drop, successor: 'R1' }, 'R5')).toMatchObject({ action: 'removed' })
			expect(get(DESIGN)).not.toContain('**R5**')
		})
		it('E26: it is removed when the call gives the words of the finding that say no goal needs it', () => {
			review('[case] R5: C6 a build may add it, no goal  needs it')
			expect(done({ ...drop, unneeded: 'A build may add it; no goal needs it' }, 'R5')).toMatchObject({
				action: 'removed',
			})
			expect(get(DESIGN)).not.toContain('**R5**')
		})
		it('E26: it is not marked to be removed either, while something cites it', () => {
			put(DESIGN, spec('', stmt('R1', 'from: R5'), stmt('R5', '', 'assumed')))
			review('[case] R5: C4 names no bound')
			expect(refused({ ...drop, reason: 'vague' }, 'R5')).toMatchObject({ reason: 'finding' })
		})
		it('E26: it is held only by a finding on it, that is to answer, in the review of its own spec', () => {
			for (const left of [
				'',
				'[case] R10: C4 unlike R5 it names no bound',
				'[case] none: C6 no actor is named, unlike R5',
				'[wording] R5: C3 says it twice',
				'[inside] R5: C7 the order',
				'[case, stands: #9 Q50] R5: C4 names no bound',
			]) {
				put(DESIGN, spec('', stmt('R1'), stmt('R5', '', 'assumed'), stmt('R10', '', 'assumed')))
				review(left)
				expect(done(drop, 'R5'), left).toMatchObject({ action: 'removed' })
			}
		})
		it('E26: it is held while the finding waits for the Council, and free once its question left the spec', () => {
			const asked = `${spec('', stmt('R1'), stmt('R5', '', 'assumed'))}\n## Open questions\n\n- Q5: Keep it?\n`
			put(DESIGN, asked)
			review('[data-case] Q5: R5: C4 may lose data')
			expect(refused(drop, 'R5').message).toContain('under Q5')
			put(DESIGN, asked.replace('- Q5: Keep it?', '- None open.'))
			expect(done(drop, 'R5')).toMatchObject({ action: 'removed' })
		})
		it('E26: it is held while one finding on it waits for the Council, whatever another one says', () => {
			put(DESIGN, `${spec('', stmt('R1'), stmt('R5', '', 'assumed'))}\n## Open questions\n\n- Q5: Keep it?\n`)
			const unneeded = 'no goal needs it'
			review('[case] R5: C6 no goal needs it; [data-case] Q5: R5: C4 may lose data')
			expect(refused({ ...drop, unneeded }, 'R5').message).toContain('under Q5')
			// The answers to a review that stopped leave what waits as it is.
			review('[case] R1: C4 a; [data-case] Q5: R5: C4 may lose data', '2, answered')
			expect(refused(drop, 'R5').message).toContain('under Q5')
			review('[case] R5: C4 vague; [data-case] Q5: R5: C6 no goal needs it')
			expect(done({ ...drop, unneeded }, 'R5')).toMatchObject({ action: 'removed' })
		})
		it("E26: it is free once the Council's answers to a review that stopped are recorded", () => {
			review('[case] R5: C4 names no bound', '1, answered')
			expect(done(drop, 'R5')).toMatchObject({ action: 'removed' })
		})
		it('E26: it is held by a finding of an earlier version, which named no statement, when its text names it', () => {
			// The agent gave that version's labels, so none of them says that a finding is not to answer.
			for (const left of ['[case] C4 R10: names no bound; C4 R1', '[mechanics] C7 R10: the order']) {
				review(left)
				expect(refused(drop, 'R10'), left).toMatchObject({ reason: 'finding' })
			}
			expect(done(drop, 'R5')).toMatchObject({ action: 'removed' })
		})
		it("E26: it is removed on the Council's decision, which the finding keeps, and refused without it", () => {
			put(DESIGN, `${spec('', stmt('R1'), stmt('R5', '', 'assumed'))}\n## Open questions\n\n- Q5: Keep it?\n`)
			const decidedBy = ['Council 2026-12-28 {O1}']
			for (const left of [
				'[case] R1: C4 a; [case] R5: C4 vague a\\|b',
				// The cell of a finding on `C:\\x|y\\`, its last backslash next to the end of the cell.
				'[case] R5: C4 vague C:\\\\x\\|y\\\\',
				'[case] R1: C4 a; [data-case] Q5: R5: C4 may lose data',
			]) {
				const before = get(DESIGN)
				review(left)
				for (const none of [[], [' ']])
					expect(refused({ ...drop, decidedBy: none }, 'R5').message).toContain('--decided-by')
				expect(done({ ...drop, decidedBy }, 'R5'), left).toMatchObject({ action: 'removed' })
				expect(get(DESIGN)).not.toContain('**R5**')
				expect(get(VERDICTS)).toContain(`| ${left} (R5 removed by Council 2026-12-28 {O1}) |`)
				put(DESIGN, before)
			}
		})
		it("E26: the Council's decision is in the record entry of a statement that is only marked", () => {
			put(DESIGN, spec('', stmt('R1', 'from: R5'), stmt('R5', '', 'assumed')))
			review('[case] R5: C4 vague')
			const given = { ...drop, reason: 'dropped', decidedBy: ['Council 2026-12-28'] }
			expect(done(given, 'R5')).toMatchObject({ action: 'marked' })
			expect(get('.agents/spec/changes.md')).toContain('Decided by Council 2026-12-28.')
		})
		it('E26: it is removed as before with no review open', () => {
			expect(done(drop, 'R5')).toMatchObject({ action: 'removed' })
			put(VERDICTS, '# Verdicts: spec\n')
			expect(done(drop, 'R10')).toMatchObject({ action: 'removed' })
		})
	})
	it('E20: rules.mjs remove gives the result of removeStatement for the same input', () => {
		const script = join(import.meta.dirname, '../../skills/spec-controller/scripts/rules.mjs')
		const exec = (...args: string[]) => spawnSync('node', [script, 'remove', ...args], { cwd: root, encoding: 'utf8' })
		const marked = exec(`${at(DESIGN)}#R4`, '--successor', 'none', '--reason', 'no longer needed')
		expect(marked.status).toBe(0)
		expect(JSON.parse(marked.stdout)).toMatchObject({ done: true, action: 'marked' })
		expect(exec('R4', '--keep').status).toBe(0)
		const ok = exec(`${at(DESIGN)}#R4`, '--successor', 'R6', '--record', 'By the Council.')
		expect(ok.status).toBe(0)
		expect(JSON.parse(ok.stdout)).toMatchObject({ done: true, action: 'removed', id: 'R4' })
		expect(get(DESIGN)).not.toContain('R4 (')
		const before = get(DESIGN)
		const bad = exec('R5', '--successor', 'R99')
		expect(bad.status).toBe(1)
		expect(JSON.parse(bad.stdout)).toMatchObject({ done: false, reason: 'successor' })
		expect(get(DESIGN)).toBe(before)
		expect(exec('R5').status).toBe(1)
		expect(exec().status).toBe(2)
	})
	it('E22: a use case of a code spec that cites the statement is repaired with a successor, and named as a citer when there is none', () => {
		put(FN, ucSpec())
		const marked = run({ successor: 'none', reason: 'no longer needed' }, 'R2')
		expect(marked).toMatchObject({ done: true, action: 'marked' })
		expect((marked as Done).citers).toContainEqual({
			kind: 'statement',
			citer: 'UC1',
			file: FN,
			line: 11,
			list: 'sdd.serves',
		})
		expect(get(FN)).toContain('<!-- ail sdd.serves: spec#R2 -->')
		const r = run({ successor: `${DESIGN}#R3` }, 'R2')
		expect(r, JSON.stringify(r)).toMatchObject({ done: true, action: 'removed', id: 'R2' })
		expect(get(FN)).toContain('### **UC1** — Keep a note (A1)\n<!-- ail sdd.serves: spec#R3 -->\n\n(approved)')
		expect(checkProject(root).failures).toEqual([])
	})
})

describe('remove: the Inputs cell (spec-integrity#UC21)', () => {
	it('E14: a removal leaves the Inputs cell of the rows that stay as it was (spec-integrity#R480)', () => {
		put(
			'.agents/spec/verdicts.md',
			'# Verdicts\n\n| Criterion | Verdict | Inputs |\n| --- | --- | --- |\n| R4 | holds | R4 |\n| R6 | holds | .agents/spec/README.md#R4@def, R4 |\n| R4 | fails | R4 |\n',
		)
		done({ successor: 'R6' })
		expect(get('.agents/spec/verdicts.md')).toBe(
			'# Verdicts\n\n| Criterion | Verdict | Inputs |\n| --- | --- | --- |\n| R6 | holds | .agents/spec/README.md#R4@def, R4 |\n',
		)
	})
})

describe('the test names and verdict rows a removal rewrites (spec-integrity#R369, spec-integrity#R387)', () => {
	const code = `---\ntests:\n  - a.test.ts\nmetadata:\n  ail: "0.1"\n${IMP}---\n\n# T\n\n${stmt('E1')}${stmt('E2')}`
	beforeEach(() => {
		base()
		put(FN, code)
	})

	it('E16: the title itself is rewritten, not the same words written before it on the line', () => {
		put('src/a.test.ts', "it.each([['E1']])('E1', () => {})\n")
		done({ successor: 'E2' }, `${FN}#E1`)
		expect(get('src/a.test.ts')).toBe("it.each([['E1']])('E2', () => {})\n")
	})
	it('E16: a verdicts row written bold goes with its statement', () => {
		put('src/a.verdicts.md', '# V\n\n| Criterion | Verdict |\n| --- | --- |\n| **E1** | holds |\n| `E2` | holds |\n')
		done({ successor: 'none', reason: 'x' }, `${FN}#E1`)
		expect(get('src/a.verdicts.md')).not.toContain('E1')
		expect(get('src/a.verdicts.md')).toContain('| `E2` | holds |')
	})
	it('E16: a mention after other words is a citer and cites the successor', () => {
		put('src/a.test.ts', "it('spec-controller E1: does it', () => {})\n")
		const r = run({ successor: 'none', reason: 'x' }, `${FN}#E1`) as Done
		expect(r.citers).toMatchObject([{ kind: 'test-name', citer: 'spec-controller E1: does it' }])
		run({ keep: true }, `${FN}#E1`)
		done({ successor: 'E2' }, `${FN}#E1`)
		expect(get('src/a.test.ts')).toBe("it('spec-controller E2: does it', () => {})\n")
	})
	it('E16: the removed ID named twice beside its successor leaves one successor and its colon', () => {
		put('src/a.test.ts', "it('E2, E1, E1: x', () => {})\nit('E1, E1, E2: y', () => {})\n")
		done({ successor: 'E2' }, `${FN}#E1`)
		expect(get('src/a.test.ts')).toBe("it('E2: x', () => {})\nit('E2: y', () => {})\n")
	})
	it('E16: a braced group left with no member goes whole', () => {
		put('src/a.test.ts', "it('E1: spec#{R6}, spec#R1 both', () => {})\n")
		done({ successor: 'R1' }, 'R6')
		expect(get('src/a.test.ts')).toBe("it('E1: spec#R1 both', () => {})\n")
	})
	it('E16: a member of a braced group whose successor is under another key refuses the removal, naming the test file and line', () => {
		put('.agents/spec/kid/README.md', spec('', stmt('R9')))
		put('src/a.test.ts', "it('E1: one', () => {})\nit('spec#{R6, R1}: both', () => {})\n")
		const r = run({ successor: '.agents/spec/kid/README.md#R9' }, 'R6')
		expect(r).toMatchObject({ done: false, reason: 'form' })
		expect((r as { message: string }).message).toContain('src/a.test.ts:2 writes spec#R6 inside a braced group')
	})
})
