import { describe, expect, it } from 'vitest'
import { addEntry, deriveKey, KeyCollision, prepareReferences } from './refwrite.js'

const ROOT = '/p'
const none = new Set<string>()
const doc = (records: string) => `---\nmetadata:\n  ail: "1.0"\n${records}---\n\n# T\n`
const prep = (
	text: string,
	lists: { from?: string[]; serves?: string[]; decidedBy?: string[] },
	file = '/p/src/a.spec.md',
) => prepareReferences({ file, text, root: ROOT, lists: { from: [], serves: [], decidedBy: [], ...lists } })

describe('the form a command writes a reference in (spec-integrity#R472, spec-integrity#R473, spec-integrity#R481, spec-integrity#R482, spec-integrity#R498, spec-integrity#R514, spec-integrity#R518, spec-integrity#R529)', () => {
	it('E1: the key of an entry for a file comes from its name', () => {
		expect(deriveKey({ file: '/p/skills/spec-controller/spec-controller.spec.md', root: ROOT }, none)).toBe(
			'spec-controller',
		)
		expect(deriveKey({ file: '/p/.research/spec-integrity/Evidence_1.md', root: ROOT }, none)).toBe('evidence-1')
		expect(deriveKey({ file: '/p/src/hash.ts', root: ROOT }, none)).toBe('hash')
	})
	it('E2: the key of a project spec or a skill comes from its folder, and the root project spec is project-spec', () => {
		expect(deriveKey({ file: '/p/.agents/spec/session/README.md', root: ROOT }, none)).toBe('session')
		expect(deriveKey({ file: '/p/.agents/spec/README.md', root: ROOT }, none)).toBe('project-spec')
		expect(deriveKey({ file: '/p/skills/sdd/SKILL.md', root: ROOT }, none)).toBe('sdd')
	})
	it('E3: the key of an entry for a URL comes from the last part of its path', () => {
		expect(deriveKey({ url: 'https://agentskills.io/specification' }, none)).toBe('specification')
		expect(deriveKey({ url: 'https://github.com/cyberuni/cyber-sdd.git' }, none)).toBe('cyber-sdd')
		expect(deriveKey({ url: 'https://example.com/a/b/Notes.md' }, none)).toBe('notes')
	})
	it('E4: a derived key that is taken is derived for none of the entries involved: the command refuses, names them, and never adds a number', () => {
		const taken = () => deriveKey({ file: '/p/x/hash.ts', root: ROOT }, new Set(['hash']))
		expect(taken).toThrow(KeyCollision)
		expect(taken).toThrow(/`hash`/)
		expect(() => deriveKey({ file: '/p/x/hash.ts', root: ROOT }, new Map([['hash', './other.ts']]))).toThrow(
			/`\.\/other\.ts` and `x\/hash\.ts`/,
		)
		try {
			deriveKey({ file: '/p/x/hash.ts', root: ROOT }, new Set(['hash', 'hash-2']))
		} catch (e) {
			expect((e as KeyCollision).key).toBe('hash')
			expect((e as KeyCollision).message).not.toMatch(/hash-\d/)
		}
		expect(deriveKey({ file: '/p/x/hash.ts', root: ROOT }, new Set(['hash-2']))).toBe('hash')
		expect(deriveKey({ file: `/p/${'a'.repeat(90)}.md`, root: ROOT }, none)).toHaveLength(64)
		expect(deriveKey({ file: '/p/---.md', root: ROOT }, none)).toBe('ref')
		// Through the references of a statement: an entry held under the key, and two entries of one change.
		const held = prep(doc('  ail.imports.hash: ./other.ts\n'), { from: ['../x/hash.ts#E1'] }, '/p/src/a.spec.md')
		expect(held.ok).toBe(false)
		expect(held.ok ? '' : held.message).toMatch(/hash.*R498|R498.*hash/s)
		const two = prep(doc(''), { from: ['../a/x.spec.md#E1', '../b/x.spec.md#E1'] })
		expect(two.ok).toBe(false)
		expect(two.ok ? '' : two.message).toContain('`x`')
		expect(two.ok ? '' : two.message).not.toContain('x-2')
		// An entry that holds a key keeps it, and the agent's own key for the second entry settles it.
		const keyed = prep(doc('  ail.imports.x: ../a/x.spec.md\n'), { from: ['../a/x.spec.md#E1'] })
		expect(keyed).toMatchObject({ ok: true, added: [] })
		const given = prep(doc('  ail.imports.x: ../a/x.spec.md\n  ail.imports.x-b: ../b/x.spec.md\n'), {
			from: ['../a/x.spec.md#E1', '../b/x.spec.md#E1'],
		})
		expect(given).toMatchObject({ ok: true, added: [] })
	})
	it('E5: an entry is added to a record, its line under metadata, or the front matter made', () => {
		expect(addEntry(doc(''), 'imports', 'ctl', '../c.spec.md')).toEqual({
			ok: true,
			text: '---\nmetadata:\n  ail: "1.0"\n  ail.imports.ctl: ../c.spec.md\n---\n\n# T\n',
		})
		expect(addEntry(doc('  ail.imports.ctl: ../c.spec.md\n'), 'imports', 'hash', './hash.ts')).toEqual({
			ok: true,
			text: '---\nmetadata:\n  ail: "1.0"\n  ail.imports.ctl: ../c.spec.md\n  ail.imports.hash: ./hash.ts\n---\n\n# T\n',
		})
		expect(addEntry('# T\n\ntext\n', 'imports', 'repo', 'https://github.com/o/r')).toEqual({
			ok: true,
			text: '---\nmetadata:\n  ail.imports.repo: https://github.com/o/r\n---\n# T\n\ntext\n',
		})
	})
	it('E6: an entry is not added to a front matter whose metadata holds no map, or that cannot be read, and the command says so', () => {
		const why = (text: string) => {
			const r = addEntry(text, 'imports', 'ctl', '../c.spec.md')
			return r.ok ? '' : r.message
		}
		expect(why('---\nmetadata: none\n---\n\n# T\n')).toContain('`metadata:` is not a map')
		expect(why('---\n- a\n---\n\n# T\n')).toContain('not a map of keys')
		expect(why('---\na: [\n---\n\n# T\n')).toContain('cannot be read')
	})
	it('E12: a key derived for an entry that would not begin with a letter is refused, and the caller gives the key', () => {
		const digit = () => deriveKey({ file: '/p/docs/0037-keys.md', root: ROOT }, none)
		expect(digit).toThrow(KeyCollision)
		expect(digit).toThrow(/letter/)
		const r = prep(doc(''), { from: ['../docs/0037-keys.md'] })
		expect(r.ok).toBe(false)
		const given = prep(doc('  ail.imports.adr-0037: ../docs/0037-keys.md\n'), { from: ['../docs/0037-keys.md'] })
		expect(given).toMatchObject({ ok: true, lists: { from: ['adr-0037'] }, added: [] })
	})
	it('E7: the items of one key are one braced group, a member alone without braces, a range in braces', () => {
		const text = doc('  ail.imports.ctl: ../c.spec.md\n  ail.imports.root: ../../r.md\n')
		const r = prep(text, { from: ['R1', 'ctl#E60', 'root#R2', 'ctl#E61', 'root#{R5-R7}', 'ctl#{E62..E64}'] })
		expect(r).toMatchObject({ ok: true, lists: { from: ['R1', 'ctl#{E60, E61, E62..E64}', 'root#{R2, R5..R7}'] } })
		expect(prep(text, { from: ['root#R2'] })).toMatchObject({ lists: { from: ['root#R2'] } })
	})
	it('E8: the labels of one decision source are one braced group after the source', () => {
		const text = doc('  ail.imports.cyber-sdd: https://github.com/cyberuni/cyber-sdd\n')
		const r = prep(text, {
			decidedBy: ['cyber-sdd#289 Q97', 'Council 2026-12-19', 'cyber-sdd#289 {O245, F3}', 'Council 2026-12-19 Q1'],
		})
		expect(r).toMatchObject({
			ok: true,
			lists: { decidedBy: ['cyber-sdd#289 {Q97, O245, F3}', 'Council 2026-12-19 Q1'] },
		})
		const undated = prep(text, { decidedBy: ['Council Q59', 'cyber-sdd#289 Q1', 'Council F17', 'Council {O55}'] })
		expect(undated).toMatchObject({ ok: true, lists: { decidedBy: ['Council {Q59, F17, O55}', 'cyber-sdd#289 Q1'] } })
	})
	it('E9: a path to a file a record declares is written through its key, and one it does not declare through an added entry', () => {
		const text = doc('  ail.imports.ctl: ../c.spec.md\n')
		const known = prep(text, { from: ['../c.spec.md#E1', '../c.spec.md#E2'] })
		expect(known).toMatchObject({ ok: true, lists: { from: ['ctl#{E1, E2}'] }, added: [] })
		const added = prep(text, { from: ['../d/hash.ts', '../x/README.md#R1'] }, '/p/src/a.spec.md')
		expect(added).toMatchObject({
			ok: true,
			lists: { from: ['hash', 'x#R1'] },
			added: [
				{ record: 'imports', key: 'hash', reference: '../d/hash.ts' },
				{ record: 'imports', key: 'x', reference: '../x/README.md' },
			],
		})
		if (added.ok) expect(added.text).toContain('hash: ../d/hash.ts')
		const decision = prep(text, { decidedBy: ['../r/evidence.md#D8'] })
		expect(decision).toMatchObject({
			lists: { decidedBy: ['evidence#D8'] },
			added: [{ record: 'imports', key: 'evidence' }],
		})
	})
	it('E10: a URL item goes through an entry holding the URL, and one no key form carries is kept as given', () => {
		const r = prep(doc(''), {
			from: [
				'https://agentskills.io/specification',
				'https://agentskills.io/specification#R1',
				'https://x.io/a#section',
			],
		})
		expect(r).toMatchObject({
			ok: true,
			lists: { from: ['specification', 'specification#R1', 'https://x.io/a#section'] },
			added: [{ record: 'imports', key: 'specification', reference: 'https://agentskills.io/specification' }],
		})
		expect(r.ok ? r.kept : []).toHaveLength(1)
	})
	it('E11: an entry added to a file opted in by the comment line gives it front matter that carries the opt-in, in place of the comment', () => {
		expect(addEntry('<!-- ail 1.0 -->\n\n# T\n\ntext\n', 'imports', 'ctl', '../c.spec.md')).toEqual({
			ok: true,
			text: '---\nmetadata:\n  ail: "1.0"\n  ail.imports.ctl: ../c.spec.md\n---\n\n# T\n\ntext\n',
		})
	})
})
