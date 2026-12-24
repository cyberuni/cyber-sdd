import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { removalMark } from './entries.js'
import { checkProject } from './project.js'
import { REGISTRY_FILE } from './registry.js'
import { removeSpec, type SpecRemoved, type SpecRemoveInput } from './spec-remove.js'

let root: string
const at = (path: string) => join(root, path)
const put = (path: string, text: string) => {
	mkdirSync(dirname(at(path)), { recursive: true })
	writeFileSync(at(path), text)
}
const get = (path: string) => readFileSync(at(path), 'utf8')
const has = (path: string) => existsSync(at(path))
const noHistory = () => []
const stmt = (id: string, ann = '') =>
	`- ${id} (directed) text of ${id}.\n  <!-- ail id: ${id}${ann === '' ? '' : `; ${ann}`} -->\n`
const spec = (records: string, ...items: string[]) =>
	`---\nmetadata:\n  ail: "1.0"\n${records}---\n\n# T\n\n## Requirements\n\n${items.join('')}`
/** A project spec: its records, a title, the link to the parent's terms when it has a parent, and its statements. */
const design = (title: string, records: string, up: string | undefined, children: string[], ...items: string[]) =>
	`---\nmetadata:\n  ail: "1.0"\n${records}---\n\n# ${title}\n\n(approved) The outcome of ${title}.\n  <!-- ail -->\n\n${
		up === undefined ? '' : `The terms of the parent project spec, [SDD](${up}), hold here.\n\n`
	}${children.length === 0 ? '' : `| Child | Skill | Loop |\n| --- | --- | --- |\n${children.join('\n')}\n\n`}## Criteria\n\n${items.join('')}`
const ROOT = '.agents/spec/spec.md'
const ALPHA = '.agents/spec/alpha/spec.md'
const INNER = '.agents/spec/alpha/inner/spec.md'
const BETA = '.agents/spec/beta/spec.md'
const GAMMA = '.agents/spec/gamma/spec.md'
const REGISTRY = REGISTRY_FILE
const ROOT_TEXT = design(
	'SDD',
	'',
	undefined,
	[
		'| [alpha](alpha/spec.md) | `alpha-skill` | alpha does it |',
		'| [beta](beta/spec.md) | | beta does it |',
		'| [gamma](gamma/spec.md) | | gamma does it |',
	],
	stmt('R1'),
)
const ALPHA_TEXT = design(
	'Alpha',
	'  ail.imports.project-spec: ../spec.md\n',
	'../spec.md',
	['| [inner](inner/spec.md) | | inner does it |'],
	stmt('R1', 'sdd.from: project-spec#R1'),
	stmt('R2', 'sdd.from: project-spec#R1'),
)
const INNER_TEXT = design(
	'Inner',
	'  ail.imports.alpha: ../spec.md\n',
	'../spec.md',
	[],
	stmt('R1', 'sdd.from: alpha#R1'),
)
const BETA_TEXT = design('Beta', '  ail.imports.project-spec: ../spec.md\n', '../spec.md', [], stmt('R1'), stmt('R2'))
const GAMMA_TEXT = design('Gamma', '  ail.imports.project-spec: ../spec.md\n', '../spec.md', [], stmt('R1'))
const BETA_REAL = `---\nmetadata:\n  ail: "1.0"\n  ail.implements.beta: ./spec.md\n---\n\n# Realization\n\n## R1\n\n- E1 (induced) the edge.\n  <!-- ail id: E1; sdd.from: R1 -->\n\n## Untraced\n\n- R2\n`
const VERDICTS = (id: string) => `# Verdicts\n\n| ID | Verdict |\n| --- | --- |\n| ${id} | pass |\n`
const CHANGES = (id: string) => `# Changes\n\n## ${id}\n\nSource: the Council.\n`
const FREE = 'src/free.spec.md'
const LIB = 'src/lib.spec.md'
const NAMED = 'src/named.spec.md'
const USER = 'src/user.spec.md'

const change = (file: string, more: Partial<SpecRemoveInput> = {}, options = {}) =>
	removeSpec(root, { file, cwd: root, ...more }, { history: noHistory, ...options })
type Refusal = Extract<SpecRemoved, { done: false }>
type Done = Extract<SpecRemoved, { done: true }>
/** Every file of the project with its text, to tell that a refusal changed none. */
const tree = (dir = root, out: Record<string, string> = {}): Record<string, string> => {
	for (const e of readdirSync(dir, { withFileTypes: true })) {
		const p = join(dir, e.name)
		if (e.isDirectory()) tree(p, out)
		else out[p.slice(root.length + 1)] = readFileSync(p, 'utf8')
	}
	return out
}
/** Asserts a refusal that changed no file. */
const refused = (file: string, more: Partial<SpecRemoveInput> = {}, options = {}): Refusal => {
	const before = tree()
	const r = change(file, more, options)
	expect(tree()).toEqual(before)
	expect(r.done).toBe(false)
	return r as Refusal
}
const done = (file: string, more: Partial<SpecRemoveInput> = {}, options = {}): Done => {
	const r = change(file, more, options)
	expect(r, JSON.stringify(r)).toMatchObject({ done: true })
	return r as Done
}
const valid = () => expect(checkProject(root).failures).toEqual([])
const registryOf = () =>
	JSON.parse(get(REGISTRY)) as { files: Record<string, { statements: Record<string, unknown>; retired: string[] }> }
const markOf = (file: string) => removalMark(/^---\n([\s\S]*?)\n---\n/.exec(get(file))?.[1])

beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'spec-remove-'))
	put('package.json', '{}\n')
	put(ROOT, ROOT_TEXT)
	put(ALPHA, ALPHA_TEXT)
	put(INNER, INNER_TEXT)
	put(BETA, BETA_TEXT)
	put('.agents/spec/beta/realization.md', BETA_REAL)
	put('.agents/spec/beta/changes.md', CHANGES('R1'))
	put('.agents/spec/beta/verdicts.md', VERDICTS('R1'))
	put(GAMMA, GAMMA_TEXT)
	put(FREE, spec('', stmt('E1'), stmt('E2', 'sdd.from: ./free.spec.md#E1')))
	put('src/free.changes.md', CHANGES('E1'))
	put('src/free.verdicts.md', VERDICTS('E1'))
	put(LIB, spec('', stmt('E1'), stmt('E2')))
	put(NAMED, spec('', stmt('E1'), stmt('E2')))
	put(
		USER,
		spec(
			'  ail.imports.named: ./named.spec.md\n  ail.imports.cyber-sdd: https://github.com/cyberuni/cyber-sdd\n',
			stmt('E1'),
		),
	)
	put('src/user.test.ts', "import { it } from 'vitest'\nit('E1: plain', () => {})\n")
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

describe('remove a spec file whole (spec-integrity#UC27, spec-integrity#R381)', () => {
	it('E1: a code spec nothing cites is gone with its changes and verdicts records, its IDs are retired, and the check stays valid', () => {
		valid()
		const r = done(FREE)
		expect(r).toMatchObject({ action: 'removed', file: FREE, entries: [] })
		expect(r.removed.sort()).toEqual(['src/free.changes.md', 'src/free.spec.md', 'src/free.verdicts.md'])
		for (const f of [FREE, 'src/free.changes.md', 'src/free.verdicts.md']) expect(has(f)).toBe(false)
		expect(has(LIB)).toBe(true)
		expect(registryOf().files[FREE]).toMatchObject({ statements: {}, retired: ['E1', 'E2'] })
		valid()
	})

	it('E2: a project spec nothing cites is gone with its realization, changes, and verdicts records and its folder, and its row leaves the parent’s table of children', () => {
		const r = done(BETA)
		expect(r.removed.sort()).toEqual(
			[
				'.agents/spec/beta/changes.md',
				'.agents/spec/beta/realization.md',
				'.agents/spec/beta/spec.md',
				'.agents/spec/beta/verdicts.md',
			].sort(),
		)
		expect(has('.agents/spec/beta')).toBe(false)
		expect(r.table).toEqual({ file: ROOT, lost: false })
		expect(get(ROOT)).not.toContain('[beta]')
		expect(get(ROOT)).toContain('[alpha](alpha/spec.md)')
		expect(get(ROOT)).toContain('[gamma](gamma/spec.md)')
		expect(registryOf().files[BETA]?.retired).toEqual(['R1', 'R2'])
		valid()
	})

	it('E3: a project spec named by the folder is removed as its file, and one the agent names by its folder as well', () => {
		done('.agents/spec/gamma')
		expect(has('.agents/spec/gamma')).toBe(false)
		done('.agents/spec/beta/spec.md')
		expect(has('.agents/spec/beta')).toBe(false)
		valid()
	})

	it('E4: the last child of a project spec leaves it without its table of children (spec-integrity#UC27.7, spec-integrity#R438)', () => {
		const r = done(INNER)
		expect(r.table).toEqual({ file: ALPHA, lost: true })
		expect(get(ALPHA)).not.toContain('| Child |')
		expect(get(ALPHA)).not.toContain('[inner]')
		expect(get(ALPHA)).toContain('## Criteria')
		expect(has('.agents/spec/alpha/inner')).toBe(false)
		expect(has(ALPHA)).toBe(true)
		valid()
	})

	it('E5: a statement of the file that cites another of its own, and a realization key of the records removed with it, do not hold the removal back (spec-integrity#UC27, spec-integrity#R381, spec-integrity#R383)', () => {
		// beta's realization cites its own R1 through an edge, and free's E2 cites its own E1: both leave with the file.
		expect(done(BETA)).toMatchObject({ action: 'removed' })
		expect(done(FREE)).toMatchObject({ action: 'removed' })
		valid()
	})
})

describe('refuse the removal of a spec file that a statement of it is cited from (spec-integrity#UC27.2, spec-integrity#R383)', () => {
	it('E6: a statement cited from another spec file is refused, each statement named with its citers, and no file changes', () => {
		put('src/c.spec.md', spec('', stmt('E1', 'sdd.from: ./lib.spec.md#E1')))
		const r = refused(LIB)
		expect(r.reason).toBe('cited')
		expect(r.citers).toEqual([
			{
				kind: 'statement',
				file: 'src/c.spec.md',
				line: expect.any(Number),
				item: expect.stringContaining('E1 (sdd.from ./lib.spec.md#E1 of E1)'),
			},
		])
		expect(r.message).toContain('src/c.spec.md')
		expect(has(LIB)).toBe(true)
		expect(has(REGISTRY)).toBe(false)
	})

	it('E7: a statement cited from another project spec, or from an item in the annotation of a realization’s edge line outside the records removed with the file, is refused, each citer named', () => {
		put(
			ALPHA,
			design(
				'Alpha',
				'  ail.imports.project-spec: ../spec.md\n',
				'../spec.md',
				['| [inner](inner/spec.md) | | inner does it |'],
				stmt('R1', 'sdd.from: project-spec#R1'),
				stmt('R2', 'sdd.from: ../beta/spec.md#R2'),
			),
		)
		const r = refused(BETA)
		expect(r.citers?.map((c) => c.file)).toEqual([ALPHA])
		expect(r.citers?.[0]?.item).toContain('R2 (sdd.from')
		// A realization of another project spec with an edge that cites it.
		put(
			'.agents/spec/gamma/realization.md',
			`---\nmetadata:\n  ail: "1.0"\n  ail.implements.gamma: ./spec.md\n---\n\n# Realization\n\n## R1\n\n- E1 (induced) the edge.\n  <!-- ail id: E1; sdd.from: R1, ../beta/spec.md#R1 -->\n`,
		)
		expect(
			refused(BETA)
				.citers?.map((c) => c.file)
				.sort(),
		).toEqual([ALPHA, '.agents/spec/gamma/realization.md'])
	})

	it('E8: a test name of the spec’s own test files that cites one of its statements holds the removal back, since the test files are no record removed with it', () => {
		put('src/lib.spec.md', spec('tests:\n  - lib.test.ts\n', stmt('E1'), stmt('E2')))
		put('src/lib.test.ts', "import { it } from 'vitest'\nit('E1: itself', () => {})\n")
		const r = refused(LIB)
		expect(r.reason).toBe('cited')
		expect(r.citers).toEqual([expect.objectContaining({ kind: 'test-name', file: 'src/lib.test.ts', line: 2 })])
	})
})

describe('mark a spec file that an entry names, and complete the removal (spec-integrity#UC27.9, spec-integrity#UC27.10, spec-integrity#R494, spec-integrity#R495)', () => {
	it('E9: an entry that names the file marks it in its front matter beside metadata.ail, as a quoted one-line reason, names each entry and citer, and changes no other file but the file’s record', () => {
		put(USER, spec('  ail.imports.named: ./named.spec.md\n', stmt('E1', 'sdd.from: named#E1')))
		const before = tree()
		const r = done(NAMED, { reason: 'the feature is gone', record: 'Council 2026-12-20.' })
		expect(r).toMatchObject({ action: 'marked', file: NAMED, reason: 'the feature is gone', removed: [] })
		expect(r.citers?.map((c) => c.kind)).toEqual(['entry', 'key-item'])
		expect(r.citers?.[0]).toMatchObject({ file: USER, item: 'imports: named: ./named.spec.md' })
		expect(r.citers?.[1]).toMatchObject({ file: USER, item: 'named#E1' })
		expect(r.next).toContain('once no item cites it, run remove-spec on it again')
		expect(markOf(NAMED)).toBe('the feature is gone')
		expect(get(NAMED)).toContain('metadata:\n  ail: "1.0"\n  sdd:\n    removing: "the feature is gone"\n')
		const after = tree()
		const changed = Object.keys(after).filter((f) => after[f] !== before[f])
		expect(changed.sort()).toEqual([NAMED, 'src/named.changes.md', REGISTRY].sort())
		expect(get('src/named.changes.md')).toContain('Council 2026-12-20. Marked to be removed through the command')
		expect(get('src/named.changes.md')).toContain('src/user.spec.md')
	})

	it('E10: the mark is written whatever the front matter holds, a spec file with no front matter opted in by the `<!-- ail 1.0 -->` line given front matter that carries metadata.ail and the mark in place of that line (spec-integrity#R532)', () => {
		put(NAMED, '<!-- ail 1.0 -->\n\n# Named\n\n## Requirements\n\n' + stmt('E1'))
		done(NAMED, { reason: 'gone' })
		expect(get(NAMED).startsWith('---\nmetadata:\n  ail: "1.0"\n  sdd:\n    removing: "gone"\n---\n')).toBe(true)
		expect(get(NAMED)).not.toContain('<!-- ail 1.0 -->')
		expect(markOf(NAMED)).toBe('gone')
		// A file with other front matter keeps it, its records and its tests.
		put(
			LIB,
			'---\ntests:\n  - lib.test.ts\nmetadata:\n  ail: "1.0"\n  other: kept\n---\n\n# Lib\n\n## Requirements\n\n' +
				stmt('E1'),
		)
		put('src/lib.test.ts', "import { it } from 'vitest'\n")
		put('src/lib-user.spec.md', spec('  ail.imports.lib: ./lib.spec.md\n'))
		done(LIB, { reason: 'gone too' })
		expect(get(LIB)).toContain('tests:\n  - lib.test.ts\n')
		expect(get(LIB)).toContain('other: kept')
		expect(markOf(LIB)).toBe('gone too')
	})

	it('E11: the reason is free text and never empty, holds no `;` and no `-->`, and is one line, and an entry that names the file with no reason is refused, naming each entry', () => {
		const none = refused(NAMED)
		expect(none.reason).toBe('usage')
		expect(none.citers).toEqual([expect.objectContaining({ kind: 'entry', file: USER })])
		for (const reason of ['', '  ', 'a; b', 'a --> b', 'one\ntwo'])
			expect(refused(NAMED, { reason }).reason).toBe('usage')
		expect(markOf(NAMED)).toBeUndefined()
		done(NAMED, { reason: 'with: a colon, a "quote", and `ticks`' })
		expect(markOf(NAMED)).toBe('with: a colon, a "quote", and `ticks`')
	})

	it('E12: the check keeps the mark valid, and the file keeps its statements, entries, and citers', () => {
		done(NAMED, { reason: 'gone' })
		valid()
		expect(get(USER)).toContain('named: ./named.spec.md')
		expect(get(NAMED)).toContain('- E1 (directed)')
	})

	it('E13: a second removal of a marked file with no item citing through an entry’s key and no statement cited removes it and drops each entry that names it, in one change (spec-integrity#UC27.10, spec-integrity#R495)', () => {
		put(
			'src/user2.spec.md',
			spec('  ail.implements.named: ./named.spec.md\n  ail.imports.cyber-sdd: https://github.com/cyberuni/cyber-sdd\n'),
		)
		done(NAMED, { reason: 'gone' })
		const r = done(NAMED)
		expect(r).toMatchObject({ action: 'removed', file: NAMED })
		expect(r.entries.map((e) => `${e.file} ${e.record} ${e.key}`).sort()).toEqual([
			'src/user.spec.md imports named',
			'src/user2.spec.md implements named',
		])
		expect(has(NAMED)).toBe(false)
		expect(has('src/named.changes.md')).toBe(false)
		expect(get(USER)).not.toContain('named')
		expect(get(USER)).toContain('cyber-sdd: https://github.com/cyberuni/cyber-sdd')
		expect(get('src/user2.spec.md')).not.toContain('implements')
		expect(registryOf().files[NAMED]?.retired).toEqual(['E1', 'E2'])
		valid()
	})

	it('E14: a second removal while an item cites through an entry’s key, or a statement is cited, is refused, names each with its file and line, changes no file, and the file stays marked', () => {
		put(USER, spec('  ail.imports.named: ./named.spec.md\n', stmt('E1', 'sdd.from: named#E1')))
		put('src/c.spec.md', spec('', stmt('E1', 'sdd.from: ./named.spec.md#E2')))
		done(NAMED, { reason: 'gone' })
		const r = refused(NAMED)
		expect(r.reason).toBe('cited')
		expect(r.citers?.map((c) => `${c.kind} ${c.file}`)).toEqual([
			'key-item src/user.spec.md',
			'statement src/c.spec.md',
		])
		expect(r.message).toContain('stays marked')
		expect(markOf(NAMED)).toBe('gone')
		// The agent adjusts each citer; the second removal completes it.
		put(USER, spec('  ail.imports.named: ./named.spec.md\n', stmt('E1')))
		put('src/c.spec.md', spec('', stmt('E1')))
		done(NAMED)
		expect(has(NAMED)).toBe(false)
		valid()
	})

	it('E15: an item that cites a project spec’s statement through a key, or a test name through it, holds a marked project spec back, and a project spec marked and then cleared is removed with its row', () => {
		put(
			'src/s.spec.md',
			spec(
				'  ail.imports.beta: ../.agents/spec/beta/spec.md\ntests:\n  - s.test.ts\n',
				stmt('E1', 'sdd.from: beta#R1'),
			),
		)
		put('src/s.test.ts', "import { it } from 'vitest'\nit('E1: beta#R2 is read', () => {})\n")
		const m = done(BETA, { reason: 'beta is gone' })
		expect(m.action).toBe('marked')
		expect(get(BETA)).toContain('removing: "beta is gone"')
		expect(has('.agents/spec/beta/realization.md')).toBe(true)
		expect(get(ROOT)).toContain('[beta]')
		const r = refused(BETA)
		expect(r.citers?.map((c) => c.kind)).toEqual(['key-item', 'test-name'])
		put('src/s.spec.md', spec('  ail.imports.beta: ../.agents/spec/beta/spec.md\ntests:\n  - s.test.ts\n', stmt('E1')))
		put('src/s.test.ts', "import { it } from 'vitest'\nit('E1: plain', () => {})\n")
		const last = done(BETA)
		expect(last).toMatchObject({ action: 'removed', table: { file: ROOT, lost: false } })
		expect(get('src/s.spec.md')).not.toContain('beta:')
		expect(has('.agents/spec/beta')).toBe(false)
		valid()
	})
})

describe('keep a spec file marked to be removed (spec-integrity#UC27.11, spec-integrity#R496)', () => {
	it('E16: the mark is taken off when the agent directs it, the file keeping its statements, entries, and citers, and a file not marked is refused', () => {
		put(USER, spec('  ail.imports.named: ./named.spec.md\n', stmt('E1', 'sdd.from: named#E1')))
		const unmarked = refused(NAMED, { keep: true })
		expect(unmarked.reason).toBe('not-marked')
		done(NAMED, { reason: 'gone' })
		const r = done(NAMED, { keep: true, record: 'Council 2026-12-20.' })
		expect(r).toMatchObject({ action: 'kept', file: NAMED, removed: [] })
		expect(markOf(NAMED)).toBeUndefined()
		expect(get(NAMED)).toContain('metadata:\n  ail: "1.0"\n')
		expect(get(NAMED)).not.toContain('sdd:')
		expect(get(NAMED)).not.toContain('removing')
		expect(get(USER)).toContain('named#E1')
		expect(get('src/named.changes.md')).toContain('Council 2026-12-20. Kept through the command')
		valid()
		expect(refused(NAMED, { keep: true, reason: 'x' }).reason).toBe('usage')
	})
})

describe('refuse what cannot be removed (spec-integrity#UC27.1, spec-integrity#UC27.5, spec-integrity#R418, spec-integrity#R322)', () => {
	it('E17: a spec file that does not exist, or is no spec file of the project, is said so and no file changes (spec-integrity#UC27.1)', () => {
		const none = refused('src/nope.spec.md')
		expect(none).toMatchObject({ reason: 'missing', item: 'src/nope.spec.md' })
		expect(none.message).toContain('does not exist')
		expect(refused('src/user.test.ts').reason).toBe('missing')
		expect(refused('.agents/spec/alpha/changes.md').reason).toBe('missing')
		expect(refused(' ').reason).toBe('usage')
	})

	it('E18: a project spec whose folder holds project specs nested below it is refused, each nested project spec named, and no file changes (spec-integrity#UC27.5, spec-integrity#R418)', () => {
		const r = refused(ALPHA)
		expect(r).toMatchObject({ reason: 'nested', item: INNER })
		expect(refused('.agents/spec/alpha').reason).toBe('nested')
		// The agent removes each nested project spec first.
		done(INNER)
		done(ALPHA)
		expect(has('.agents/spec/alpha')).toBe(false)
		valid()
	})
})

describe('the write (spec-integrity#UC27.3, spec-integrity#UC27.4, spec-integrity#R320, spec-integrity#R364, spec-integrity#R397)', () => {
	it('E19: a file the change writes that another writer changed between the read and the write stops the write, which names it and writes none (spec-integrity#UC27.3)', () => {
		const edited = `${ROOT_TEXT}\nedited\n`
		const r = change(BETA, { cwd: root }, { afterCheck: () => writeFileSync(at(ROOT), edited) })
		expect(r).toMatchObject({ done: false, reason: 'changed' })
		expect((r as Refusal).message).toContain(ROOT)
		expect(get(ROOT)).toBe(edited)
		expect(has(BETA)).toBe(true)
		expect(has(REGISTRY)).toBe(false)
	})

	it('E20: a failure found before the writes, an unreadable registry or a removal that would leave a reference invalid, leaves every file as it was and names the cause; a failure during the writes is not undone and the files written are reported (spec-integrity#UC27.4)', () => {
		put(REGISTRY, '{ not json')
		const bad = refused(FREE)
		expect(bad.reason).toBe('registry')
		expect(bad.message).toContain(REGISTRY)
		rmSync(at(REGISTRY))
		let n = 0
		const r = change(FREE, undefined, {
			write: (path: string, text: string) => {
				if (++n === 1) throw new Error('disk full')
				mkdirSync(dirname(path), { recursive: true })
				writeFileSync(path, text)
			},
		})
		expect(r).toMatchObject({ done: false, reason: 'partial-write' })
		expect((r as Refusal).written?.length).toBeGreaterThan(0)
	})
})

describe('the skill script (spec-integrity#R342)', { timeout: 30_000 }, () => {
	it('E21: rules.mjs remove-spec gives the result of removeSpec for the same input, printing it and exiting 0, or printing the refusal and exiting 1, and a wrong usage exits 2', () => {
		const script = join(import.meta.dirname, '../../skills/spec-controller/scripts/rules.mjs')
		const exec = (...args: string[]) =>
			spawnSync('node', [script, 'remove-spec', ...args], { cwd: root, encoding: 'utf8' })
		const marked = exec(NAMED, '--reason', 'gone', '--record', 'Council 2026-12-20.')
		expect(marked.status).toBe(0)
		expect(JSON.parse(marked.stdout)).toMatchObject({ done: true, action: 'marked', file: NAMED })
		expect(markOf(NAMED)).toBe('gone')
		const kept = exec(NAMED, '--keep')
		expect(kept.status).toBe(0)
		expect(JSON.parse(kept.stdout)).toMatchObject({ done: true, action: 'kept' })
		const ok = exec(FREE)
		expect(ok.status).toBe(0)
		expect(JSON.parse(ok.stdout)).toMatchObject({ done: true, action: 'removed', file: FREE })
		const before = tree()
		const bad = exec('src/nope.spec.md')
		expect(bad.status).toBe(1)
		expect(JSON.parse(bad.stdout)).toMatchObject({ done: false, reason: 'missing' })
		expect(tree()).toEqual(before)
		expect(exec().status).toBe(2)
		expect(exec(NAMED, LIB).status).toBe(2)
	})
})

describe('the root project spec (spec-integrity#UC27.12, spec-integrity#R547)', () => {
	it('E22: the root project spec is refused, named, and nothing changes, before the nested project specs (spec-integrity#R418) and the entries that name it (spec-integrity#R494) are looked at', () => {
		// The fixture's root holds nested project specs (R418 would refuse) and alpha, beta, and gamma name it as `project-spec` (R494 would mark).
		const r = refused(ROOT)
		expect(r).toMatchObject({ done: false, reason: 'root', item: ROOT })
		expect(r.message).toContain(ROOT)
		expect(refused('.agents/spec').reason).toBe('root')
		expect(refused(ROOT, { reason: 'gone' }).reason).toBe('root')
		expect(refused(ROOT, { keep: true }).reason).toBe('root')
		// A child project spec is not the root.
		done(BETA)
		expect(has(BETA)).toBe(false)
	})
})
