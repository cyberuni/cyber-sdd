import { createHash } from 'node:crypto'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { formatInputs, hashInput, hashInputs, parseInputs, staleness, statementChange } from './hash.js'

let root: string
const put = (path: string, text: string) => {
	mkdirSync(dirname(join(root, path)), { recursive: true })
	writeFileSync(join(root, path), text)
}
beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'hash-'))
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

describe('input hashes (project-spec#R196)', () => {
	it('E1: a file hashes by its bytes, so the same text hashes the same and a change does not', () => {
		put('a.md', 'one')
		put('b.md', 'one')
		expect(hashInput(root, 'a.md')).toBe(hashInput(root, 'b.md'))
		expect(hashInput(root, 'a.md')).toMatch(/^[0-9a-f]{12}$/)
		put('b.md', 'two')
		expect(hashInput(root, 'a.md')).not.toBe(hashInput(root, 'b.md'))
	})
	it("E1: a text file's line endings read as LF, and a file already LF keeps the hash of its bytes", () => {
		put('lf.md', 'one\ntwo\n')
		put('crlf.md', 'one\r\ntwo\r\n')
		const bytes = createHash('sha256').update('one\ntwo\n').digest('hex').slice(0, 12)
		expect(hashInput(root, 'lf.md')).toBe(bytes)
		expect(hashInput(root, 'crlf.md')).toBe(bytes)
	})
	it('E1: a binary file hashes by its bytes as they are', () => {
		put('lf.bin', 'a\0\n')
		put('crlf.bin', 'a\0\r\n')
		expect(hashInput(root, 'crlf.bin')).not.toBe(hashInput(root, 'lf.bin'))
	})
	it('E2: a folder hashes the same when the line endings of a text file in it were converted', () => {
		put('lf/a.ts', 'one\ntwo\n')
		put('crlf/a.ts', 'one\r\ntwo\r\n')
		expect(hashInput(root, 'crlf')).toBe(hashInput(root, 'lf'))
	})
	it('E2: a folder hashes by every file under it, by name and bytes, and skips node_modules and .git', () => {
		put('src/x/a.ts', 'a')
		const before = hashInput(root, 'src/x/')
		put('src/x/node_modules/dep/index.js', 'ignored')
		put('src/x/.git/HEAD', 'ignored')
		expect(hashInput(root, 'src/x')).toBe(before)
		put('src/x/deep/b.ts', 'b')
		expect(hashInput(root, 'src/x')).not.toBe(before)
	})
	it('E2: renaming a file inside a folder changes the folder hash', () => {
		put('d/a.ts', 'same')
		const before = hashInput(root, 'd')
		rmSync(join(root, 'd/a.ts'))
		put('d/b.ts', 'same')
		expect(hashInput(root, 'd')).not.toBe(before)
	})
	it('E3: a path that does not exist hashes as missing', () => {
		expect(hashInput(root, 'nope.md')).toBe('missing')
	})
	it('E3: creating an input recorded as missing changes its hash, so the row goes stale', () => {
		const recorded = hashInputs(root, ['later.md'])
		expect(recorded).toEqual([{ path: 'later.md', hash: 'missing' }])
		put('later.md', 'now here')
		expect(hashInput(root, 'later.md')).not.toBe('missing')
		expect(staleness(root, recorded)).toEqual({ stale: true, unknown: false, changed: ['later.md'] })
	})
	it('E10: a leading ./ or a trailing / names the same input, and the cell names it without them', () => {
		put('a.md', 'x')
		put('src/x/b.ts', 'y')
		expect(hashInputs(root, ['./a.md'])).toEqual(hashInputs(root, ['a.md']))
		expect(hashInputs(root, ['./a.md'])[0]?.path).toBe('a.md')
		const folder = hashInputs(root, ['src/x/', './src/x//'])
		expect(folder.map((h) => h.path)).toEqual(['src/x', 'src/x'])
		expect(folder[0]).toEqual(hashInputs(root, ['src/x'])[0])
		expect(folder[1]).toEqual(folder[0])
	})
})

describe('parts of a Markdown file (project-spec#R196, project-spec#R212)', () => {
	const spec = `# Demo

## Criteria

- **R1** (approved) first
  continued here.
  <!-- ail -->
- **R2** (approved) second.
  <!-- ail sdd.serves: G1 -->

  A second paragraph, still R2.
- **R10** (assumed) tenth.
  <!-- ail -->

## Other
`
	const realization = `# Realization

## R1

- **R1.1** (derived) a -> b: [x](y.md).
  <!-- ail sdd.from: src/demo.ts -->

## R2

- **R2.1** (derived) a -> b: [x](y.md).
  <!-- ail sdd.from: src/demo.ts -->

## Untraced

None.
`
	it('E8: a statement hashes by its own lines, so an edit to another statement leaves it alone', () => {
		put('spec.md', spec)
		const [r1, r2, r10] = ['R1', 'R2', 'R10'].map((id) => hashInput(root, `spec.md#${id}`))
		expect(new Set([r1, r2, r10]).size).toBe(3)
		put('spec.md', spec.replace('second.', 'second, reworded.'))
		expect(hashInput(root, 'spec.md#R1')).toBe(r1)
		expect(hashInput(root, 'spec.md#R10')).toBe(r10)
		expect(hashInput(root, 'spec.md#R2')).not.toBe(r2)
	})
	it('E8: the ail annotation under a statement is not hashed, so a change to it leaves the row standing', () => {
		put('spec.md', spec)
		const r2 = hashInput(root, 'spec.md#R2')
		put('spec.md', spec.replace('<!-- ail sdd.serves: G1 -->', '<!-- ail sdd.from: Q1 O2; sdd.serves: G1, G2 -->'))
		expect(hashInput(root, 'spec.md#R2')).toBe(r2)
		put('spec.md', spec.replace('- **R2** (approved) second.', '- **R2** (decided) second.'))
		expect(hashInput(root, 'spec.md#R2')).not.toBe(r2)
	})
	it('E8: a statement holds its indented continuation, so an edit to it changes the hash', () => {
		put('spec.md', spec)
		const r1 = hashInput(root, 'spec.md#R1')
		put('spec.md', spec.replace('continued here.', 'continued there.'))
		expect(hashInput(root, 'spec.md#R1')).not.toBe(r1)
	})
	it('E8: a statement whose ID is not in bold is missing', () => {
		put('spec.md', spec.replace('- **R1** (approved)', '- R1 (approved)'))
		expect(hashInput(root, 'spec.md#R1')).toBe('missing')
		expect(hashInput(root, 'spec.md#R2')).not.toBe('missing')
	})
	it('E9: a section hashes by the lines under its heading, so an edit to another section leaves it alone', () => {
		put('realization.md', realization)
		const [r1, r2] = ['R1', 'R2'].map((id) => hashInput(root, `realization.md#${id}`))
		put('realization.md', realization.replace('**R2.1** (derived)', '**R2.1** (decided)'))
		expect(hashInput(root, 'realization.md#R1')).toBe(r1)
		expect(hashInput(root, 'realization.md#R2')).not.toBe(r2)
	})
	it('E3: a statement or section that does not exist, or a part of a missing file or a folder, is missing', () => {
		put('spec.md', spec)
		put('d/a.md', 'x')
		expect(hashInput(root, 'spec.md#R9')).toBe('missing')
		expect(hashInput(root, 'nope.md#R1')).toBe('missing')
		expect(hashInput(root, 'd#R1')).toBe('missing')
	})
	it('E4: a part keeps its #ID in the cell and reads back', () => {
		put('spec.md', spec)
		const hashes = hashInputs(root, ['./spec.md#R1'])
		expect(hashes[0]?.path).toBe('spec.md#R1')
		expect(parseInputs(formatInputs(hashes))).toEqual(hashes)
		put('spec.md', spec.replace('first', 'first, reworded'))
		expect(staleness(root, hashes)).toEqual({ stale: true, unknown: false, changed: ['spec.md#R1'] })
	})
})

describe('the Inputs cell (project-spec#R196)', () => {
	it('E4: formats as path@hash entries and reads back the same', () => {
		put('a.md', 'x')
		put('src/b.ts', 'y')
		const hashes = hashInputs(root, ['a.md', 'src/b.ts'])
		const cell = formatInputs(hashes)
		expect(cell).toMatch(/^a\.md@[0-9a-f]{12}; src\/b\.ts@[0-9a-f]{12}$/)
		expect(parseInputs(cell)).toEqual(hashes)
	})
	it('E5: an empty cell, none, or a dash reads as no hashes', () => {
		for (const cell of ['', '  ', 'none', '-']) expect(parseInputs(cell)).toEqual([])
	})
	it('E4: a path may hold an @, because the hash follows the last one', () => {
		expect(parseInputs('node_modules/@x/y.js@0123456789ab')).toEqual([
			{ path: 'node_modules/@x/y.js', hash: '0123456789ab' },
		])
	})
	it('E7: a malformed entry throws instead of reading as fresh', () => {
		for (const cell of ['a.md', 'a.md@xyz', '@0123456789ab', 'a.md@0123456789ab; b.md']) {
			expect(() => parseInputs(cell)).toThrow(/malformed input hash/)
		}
	})
})

describe('staleness by hashes (project-spec#R176, project-spec#R196)', () => {
	it('E4: a row whose inputs hash as recorded stands', () => {
		put('a.md', 'x')
		expect(staleness(root, hashInputs(root, ['a.md']))).toEqual({ stale: false, unknown: false, changed: [] })
	})
	it('E6: a changed input makes the row stale and is named', () => {
		put('a.md', 'x')
		put('b.md', 'y')
		const recorded = hashInputs(root, ['a.md', 'b.md'])
		put('b.md', 'changed')
		expect(staleness(root, recorded)).toEqual({ stale: true, unknown: false, changed: ['b.md'] })
	})
	it('E6: a change to a file under an input folder makes the row stale', () => {
		put('src/x/a.ts', 'a')
		const recorded = hashInputs(root, ['src/x'])
		put('src/x/a.ts', 'b')
		expect(staleness(root, recorded).stale).toBe(true)
	})
	it('E6: an input deleted since the row was recorded makes it stale', () => {
		put('a.md', 'x')
		const recorded = hashInputs(root, ['a.md'])
		rmSync(join(root, 'a.md'))
		expect(staleness(root, recorded).changed).toEqual(['a.md'])
	})
	it('E6: an input created since the row recorded it missing makes it stale and is named', () => {
		put('a.md', 'x')
		const recorded = hashInputs(root, ['a.md', 'b.md'])
		put('b.md', 'created')
		expect(staleness(root, recorded)).toEqual({ stale: true, unknown: false, changed: ['b.md'] })
	})
	it('E4: a change to a file that is not an input leaves the row standing, even after commits', () => {
		put('a.md', 'x')
		const recorded = hashInputs(root, ['a.md'])
		put('other.md', 'new')
		expect(staleness(root, recorded).stale).toBe(false)
	})
	it('E5: a row with no hashes, such as a commit-only row, is stale and unknown', () => {
		expect(staleness(root, [])).toEqual({ stale: true, unknown: true, changed: [] })
	})
})

describe("a criterion's own statement against its row", () => {
	const SPEC = 'a.spec.md'
	const change = (inputs: string[], edit: () => void) => {
		put(SPEC, '- **E1** (derived) one\n- **E2** (derived) two\n')
		put('a.ts', 'x')
		const recorded = hashInputs(root, inputs)
		edit()
		return statementChange(root, recorded, 'E1')
	}
	it('E11: only the entries of its own statement say whether it changed', () => {
		const inputs = [`${SPEC}#E1`, 'a.ts']
		expect(change(inputs, () => put('a.ts', 'y'))).toBe('same')
		expect(change(inputs, () => put(SPEC, '- **E1** (derived) one\n- **E2** (derived) three\n'))).toBe('same')
		expect(change(inputs, () => put(SPEC, '- **E1** (derived) other\n- **E2** (derived) two\n'))).toBe('changed')
	})
	it('E12: with no such entry it is unknown, unless the whole code spec is unchanged', () => {
		const none = () => {}
		expect(change(['a.ts'], none)).toBe('unknown')
		expect(change([], none)).toBe('unknown')
		expect(change(['gone.spec.md#E1'], none)).toBe('unknown')
		expect(change([SPEC], none)).toBe('same')
		expect(change([SPEC], () => put(SPEC, '- **E2** (derived) three\n'))).toBe('unknown')
	})
})

describe('what a spec file says (hash.spec.md E17)', () => {
	const spec = [
		'---',
		'metadata:',
		'  ail: "0.1"',
		'---',
		'# Archive',
		'',
		'- **R1** (decided) the command exits 0.',
		'  <!-- ail sdd.from: hash#UC1, Council 2026-12-01; sdd.decided-by: #9 Q1 -->',
		'',
		'```mermaid',
		'flowchart TD',
		'',
		'  A -->|E1: ok| B',
		'```',
		'',
	].join('\n')
	const hashed = (text: string) => {
		put('spec.md', text)
		return hashInput(root, 'statements:spec.md')
	}
	const edited = (from: string, to: string) => {
		expect(spec).toContain(from)
		return hashed(spec.replace(from, to))
	}
	it('E17: front matter, blank lines, annotations, line endings, and another source leave the hash as it is', () => {
		const before = hashed(spec)
		expect(before).toMatch(/^[0-9a-f]{12}$/)
		expect(edited('  ail: "0.1"', '  ail: "0.1"\n  ail.imports.x: ./x.md')).toBe(before)
		expect(edited('---\nmetadata:\n  ail: "0.1"\n---\n', '')).toBe(before)
		expect(edited('# Archive\n\n', '# Archive\n')).toBe(before)
		expect(edited('exits 0.\n', 'exits 0.\n\n')).toBe(before)
		expect(edited('Council 2026-12-01', 'Council 2026-12-02; sdd.why: asked again')).toBe(before)
		expect(edited('sdd.decided-by: #9 Q1', 'sdd.decided-by: #9 Q2')).toBe(before)
		expect(edited('sdd.from: hash#UC1, Council 2026-12-01', 'sdd.serves: hash#{UC1}')).toBe(before)
		expect(hashed(spec.replaceAll('\n', '\r\n'))).toBe(before)
	})
	it('E17: a statement, prose, a graph, or a cited use case or edge changes the hash', () => {
		const before = hashed(spec)
		for (const [from, to] of [
			['exits 0', 'exits 1'],
			['(decided)', '(assumed)'],
			['# Archive', '# Archives'],
			['E1: ok', 'E1: done'],
			['flowchart TD\n\n', 'flowchart TD\n'],
			['hash#UC1', 'hash#UC2'],
			['hash#UC1, ', ''],
			['hash#UC1', 'other#UC1'],
			['Council 2026-12-01', 'E2'],
		] as const)
			expect(edited(from, to), `${from} -> ${to}`).not.toBe(before)
	})
	it('E17: a missing file is missing, and the entry keeps its prefix', () => {
		expect(hashInput(root, 'statements:none.md')).toBe('missing')
		put('spec.md', spec)
		const cell = formatInputs(hashInputs(root, ['statements:./spec.md']))
		expect(cell).toMatch(/^statements:spec\.md@[0-9a-f]{12}$/)
		expect(staleness(root, parseInputs(cell))).toMatchObject({ stale: false })
	})
})
