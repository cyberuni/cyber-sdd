import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { migrateRecords } from './migrate-records.js'
import { checkProject } from './project.js'
import { REGISTRY_FILE } from './registry.js'

let root: string
const at = (path: string) => join(root, path)
const put = (path: string, text: string) => {
	mkdirSync(dirname(at(path)), { recursive: true })
	writeFileSync(at(path), text)
}
const get = (path: string) => readFileSync(at(path), 'utf8')
const front = (path: string) => /^---\n([\s\S]*?\n)---\n/.exec(get(path))?.[1]
const stmt = (id: string, ann = '') =>
	`- **${id}** (directed) text of ${id}.\n  <!-- ail${ann === '' ? '' : ` ${ann}`} -->\n`
/** A spec file whose front matter holds records of the old form above its `metadata`. */
const old = (records: string, ...items: string[]) =>
	`---\n${records}metadata:\n  ail: "1.0"\n---\n\n# T\n\n${items.join('')}`
const tree = (dir = root, out: Record<string, string> = {}): Record<string, string> => {
	for (const e of readdirSync(dir, { withFileTypes: true })) {
		const p = join(dir, e.name)
		if (e.isDirectory()) tree(p, out)
		else out[p.slice(root.length + 1)] = readFileSync(p, 'utf8')
	}
	return out
}
const DESIGN = '.agents/spec/README.md'
const A = 'src/a.spec.md'
const REPO = 'https://github.com/o/r'
const keys = (...pairs: [string, string][]) => new Map(pairs)
/** Asserts that a run was refused and changed no file. */
const refused = (options: Parameters<typeof migrateRecords>[1] = {}) => {
	const before = tree()
	const r = migrateRecords(root, options)
	expect(tree()).toEqual(before)
	expect(r).toMatchObject({ written: false, changed: [] })
	expect(r.refused.length).toBeGreaterThan(0)
	expect(r.message).toContain('nothing was written')
	return r
}

beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'migrate-records-'))
	put('package.json', '{}\n')
	put(DESIGN, old('', stmt('R1'), stmt('R2')))
	put('src/lib.ts', 'export {}\n')
	put('docs/0037-keys.md', '# Keys\n')
	put(
		A,
		old(
			`implements:\n  spec: ../.agents/spec/README.md\nimports:\n  lib: ./lib.ts\nsources:\n  repo: ${REPO}\ntests:\n  - a.test.ts\n`,
			stmt('E1', 'sdd.from: spec#R1, lib; sdd.decided-by: repo#12 Q1'),
		),
	)
	put('src/a.test.ts', "it('E1: spec#R1 is read', () => {})\n")
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

describe('write the records of a project in their present form (spec-integrity#R446)', () => {
	it('E1: each entry of the three records is one line under metadata, a source among the imports, and the rest of the file stays', () => {
		const body = get(A).split('\n---\n')[1]
		const r = migrateRecords(root)
		expect(r).toMatchObject({ written: true, entries: 3, merged: [], citations: [], refused: [] })
		expect(r.changed).toEqual([A])
		expect(front(A)).toBe(
			`tests:\n  - a.test.ts\nmetadata:\n  ail: "1.0"\n  ail.implements.spec: ../.agents/spec/README.md\n  ail.imports.lib: ./lib.ts\n  ail.imports.repo: ${REPO}\n`,
		)
		expect(get(A).split('\n---\n')[1]).toBe(body)
		expect(checkProject(root, { legacy: false }).failures).toEqual([])
		expect(existsSync(at(REGISTRY_FILE))).toBe(true)
	})
	it('E1: a realization is rewritten as a spec file is, and a file with no opt-in gets none', () => {
		put('.agents/spec/realization.md', '---\nimplements:\n  spec: ./README.md\n---\n\n# Realization\n')
		expect(migrateRecords(root).changed).toContain('.agents/spec/realization.md')
		expect(front('.agents/spec/realization.md')).toBe('metadata:\n  ail.implements.spec: ./README.md\n')
	})
	it('E14: a file opted in by the comment line is opted in by its front matter alone after, and its citations are read', () => {
		put(
			A,
			`---\nimplements:\n  spec: ../.agents/spec/README.md\nsources:\n  up: ../.agents/spec/README.md\n---\n\n<!-- ail 1.0 -->\n\n# T\n\n${stmt('E1', 'sdd.decided-by: up#R1')}`,
		)
		// The comment opts in no file that has front matter, which the check reports.
		expect(checkProject(root).failures.map((f) => f.kind)).toContain('unreadable')
		expect(migrateRecords(root)).toMatchObject({ written: true, refused: [] })
		expect(get(A)).toBe(
			`---\nmetadata:\n  ail: "1.0"\n  ail.implements.spec: ../.agents/spec/README.md\n---\n\n# T\n\n${stmt('E1', 'sdd.decided-by: spec#R1')}`,
		)
		expect(checkProject(root, { legacy: false }).failures).toEqual([])
		// Both opt-ins: the comment goes.
		put(A, old('imports:\n  - ./lib.ts\n', stmt('E1')).replace('# T', '<!-- ail 1.0 -->\n\n# T'))
		expect(migrateRecords(root).written).toBe(true)
		expect(get(A)).not.toContain('<!-- ail 1.0 -->')
		expect(get(A).match(/ail: "1\.0"/g)).toHaveLength(1)
	})
	it('E2: the quotes of a reference and the comments of an entry and of its record stay', () => {
		put(
			A,
			old(
				'# the design\nimplements:\n  spec: "../.agents/spec/README.md"\nimports:\n  # the code\n  lib: ./lib.ts # beside it\n',
				stmt('E1', 'sdd.from: spec#R1'),
			),
		)
		expect(migrateRecords(root).written).toBe(true)
		const f = front(A) as string
		expect(f).toContain('ail.implements.spec: "../.agents/spec/README.md"\n')
		expect(f).toContain('# the code\n  ail.imports.lib: ./lib.ts # beside it\n')
		expect(f).toContain('# the design')
	})
	it('E3: a second run finds nothing in the old form, and changes nothing', () => {
		migrateRecords(root)
		const before = tree()
		const r = migrateRecords(root)
		expect(r).toMatchObject({ written: false, changed: [], entries: 0, refused: [] })
		expect(r.message).toContain('nothing was changed')
		expect(tree()).toEqual(before)
	})
	it('E4: an entry of a record written as a list gets the key derived for its file, and one whose key cannot be derived is refused', () => {
		put(A, old('implements:\n  - ../.agents/spec/README.md\nimports:\n  - ./lib.ts\n', stmt('E1')))
		expect(migrateRecords(root)).toMatchObject({ written: true, entries: 2 })
		expect(front(A)).toContain('ail.implements.project-spec: ../.agents/spec/README.md\n  ail.imports.lib: ./lib.ts\n')
		put(A, old('imports:\n  - ../docs/0037-keys.md\n  - ./lib.ts\n  - ./x/lib.ts\n', stmt('E1')))
		const r = refused()
		expect(r.refused.map((x) => [x.file, x.line])).toEqual([
			[A, 3],
			[A, 5],
		])
		expect(r.refused[0]?.reason).toContain('does not begin with a letter')
		expect(r.refused[1]?.reason).toContain('is the key of `./lib.ts`')
	})
})

describe('an entry whose key changes (spec-integrity#R504, spec-integrity#R446)', () => {
	it('E5: a source and an import that name the same target become the import, and the citations of the source follow', () => {
		put(
			A,
			old(
				`imports:\n  repo: ${REPO}\nsources:\n  tracker: ${REPO}\n`,
				stmt('E1', 'sdd.from: repo; sdd.decided-by: tracker#12 {Q1, O2}, Council 2026-12-01'),
			),
		)
		const r = migrateRecords(root)
		expect(r).toMatchObject({
			written: true,
			merged: [{ file: A, key: 'tracker', into: 'repo', reference: REPO }],
			citations: [{ file: A, list: 'sdd.decided-by' }],
		})
		expect(front(A)).toBe(`metadata:\n  ail: "1.0"\n  ail.imports.repo: ${REPO}\n`)
		expect(get(A)).toContain('sdd.decided-by: repo#12 {Q1, O2}, Council 2026-12-01')
		expect(get('src/a.changes.md')).toContain('tracker#12 {Q1, O2} became repo#12 {Q1, O2}')
		expect(checkProject(root, { legacy: false }).failures).toEqual([])
	})
	it('E5: an implements list and an import of one file become one implements entry under the written key, in any form of the path', () => {
		for (const [listed, keyed] of [
			['../.agents/spec/README.md', '../.agents/spec/README.md'],
			['../.agents/spec/README.md', './../.agents/spec/../spec/README.md'],
			['../src/lib.spec.md', 'lib.spec.md'],
			['lib.spec.md', './lib.spec.md'],
		] as const) {
			put('src/lib.spec.md', old('', stmt('R1')))
			put(A, old(`implements:\n  - ${listed}\nimports:\n  the-spec: ${keyed}\n`, stmt('E1', 'sdd.from: the-spec#R1')))
			const r = migrateRecords(root)
			expect(r.refused, listed).toEqual([])
			expect(r).toMatchObject({ written: true, entries: 2, citations: [], merged: [{ key: '', into: 'the-spec' }] })
			expect(front(A)).toBe(`metadata:\n  ail: "1.0"\n  ail.implements.the-spec: ${keyed}\n`)
			expect(checkProject(root, { legacy: false }).failures).toEqual([])
		}
	})
	it('E5: a list that names one file twice, and an entry already in the present form, become one entry too', () => {
		put(A, old('imports:\n  - ./lib.ts\n  - ../src/lib.ts\n', stmt('E1')))
		expect(migrateRecords(root)).toMatchObject({ written: true, entries: 2, merged: [{ into: 'lib' }] })
		expect(front(A)).toBe('metadata:\n  ail: "1.0"\n  ail.imports.lib: ./lib.ts\n')
		put(
			A,
			`---\nimplements:\n  - ../.agents/spec/README.md\nmetadata:\n  ail: "1.0"\n  ail.imports.up: ../.agents/spec/README.md\n---\n\n# T\n\n${stmt('E1', 'sdd.from: up#R1')}`,
		)
		expect(migrateRecords(root)).toMatchObject({ written: true, entries: 1 })
		expect(front(A)).toBe('metadata:\n  ail: "1.0"\n  ail.implements.up: ../.agents/spec/README.md\n')
	})
	it('E5: of the keys of one target, a valid one is kept over an invalid one, a written one over a derived one, and the one of implements: over the others', () => {
		put(
			A,
			old(
				'implements:\n  spec: ../.agents/spec/README.md\nimports:\n  up: ../.agents/spec/README.md\n  0037-keys: ../docs/0037-keys.md\nsources:\n  adr: ../docs/0037-keys.md\n',
				stmt('E1', 'sdd.from: up#R1, 0037-keys'),
			),
		)
		const r = migrateRecords(root)
		expect(r.merged.map((m) => [m.key, m.into])).toEqual([
			['up', 'spec'],
			['0037-keys', 'adr'],
		])
		expect(front(A)).toContain(
			'  ail.implements.spec: ../.agents/spec/README.md\n  ail.imports.adr: ../docs/0037-keys.md\n',
		)
		expect(get(A)).toContain('sdd.from: spec#R1, adr -->')
		expect(checkProject(root, { legacy: false }).failures).toEqual([])
	})
	it('E5: a list that cites one target through two keys names it once after', () => {
		put(
			A,
			old(
				'imports:\n  a: ../.agents/spec/README.md\n  b: ../.agents/spec/README.md\n  c: ./lib.ts\n  d: ./lib.ts\n',
				stmt('E1', 'sdd.from: a#R1, b#R2, b#R1, c, d'),
			),
		)
		expect(migrateRecords(root).refused).toEqual([])
		expect(get(A)).toContain('sdd.from: a#{R1, R2}, c -->')
		put(
			A,
			old(
				`imports:\n  a: ${REPO}\n  1b: ${REPO}\nsources:\n  1c: https://github.com/o/other\n`,
				stmt('E1', 'sdd.decided-by: a#1 Q1, 1b#1 {Q1, Q2}, 1c#4 O1'),
			),
		)
		expect(migrateRecords(root, { keys: new Map([['1c', 'c']]) }).refused).toEqual([])
		expect(get(A)).toContain('sdd.decided-by: a#1 {Q1, Q2}, c#4 O1 -->')
	})
	it('E8: a key written for two targets is refused, though one of its entries would become part of another', () => {
		put(
			A,
			old(
				`imports:\n  a: ./lib.ts\n  b: ${REPO}\nsources:\n  a: ${REPO}\n`,
				stmt('E1', 'sdd.from: a; sdd.decided-by: a#1 Q1'),
			),
		)
		expect(refused().refused[0]?.reason).toContain('the key `a` names both')
	})
	it('E6: an entry whose key begins with a digit takes the key the caller gives, with each citation in the lists and the test names', () => {
		put(
			A,
			old(
				'imports:\n  0037-keys: ../docs/0037-keys.md\n  spec: ../.agents/spec/README.md\ntests:\n  - a.test.ts\n',
				stmt('E1', 'sdd.from: 0037-keys, spec#R1'),
			),
		)
		expect(migrateRecords(root, { keys: keys(['0037-keys', 'adr-0037']) })).toMatchObject({ written: true })
		expect(front(A)).toContain('  ail.imports.adr-0037: ../docs/0037-keys.md\n')
		expect(get(A)).toContain('sdd.from: adr-0037, spec#R1')
		// a swap of two keys is made in one pass, in the test names too
		put(DESIGN, old('', stmt('R1'), stmt('R2')))
		put('.agents/spec/kid/README.md', old('', stmt('R1')))
		put(
			A,
			old(
				'imports:\n  x: ../.agents/spec/README.md\n  y: ../.agents/spec/kid/README.md\ntests:\n  - a.test.ts\n',
				stmt('E1', 'sdd.from: x#R2, y#R1'),
			),
		)
		put('src/a.test.ts', "it('E1: x#R2 and y#R1', () => {})\n")
		const r = migrateRecords(root, { keys: keys(['x', 'y'], ['y', 'x']) })
		expect(r.written, JSON.stringify(r.refused)).toBe(true)
		expect(get(A)).toContain('sdd.from: y#R2, x#R1')
		expect(get('src/a.test.ts')).toBe("it('E1: y#R2 and x#R1', () => {})\n")
		expect(checkProject(root, { legacy: false }).failures).toEqual([])
	})
	it('E7: with no key given, each entry whose key breaks the rule is refused with the option that gives one, and no file changes', () => {
		put('src/b.spec.md', old('imports:\n  0037-keys: ../docs/0037-keys.md\n', stmt('E1', 'sdd.from: 0037-keys')))
		put('src/c.spec.md', old('sources:\n  0016-x: https://example.com/0016-x\n', stmt('E1')))
		const r = refused()
		expect(r.refused.map((x) => [x.file, x.line])).toEqual([
			['src/b.spec.md', 3],
			['src/c.spec.md', 3],
		])
		expect(r.refused[0]?.reason).toContain('beginning with a letter')
		expect(r.refused[0]?.reason).toContain('--key 0037-keys=<new key>')
	})
	it('E8: a new key another entry of the file holds, and a --key no entry has, are refused', () => {
		put('src/b.spec.md', old('imports:\n  0037-keys: ../docs/0037-keys.md\n  lib: ./lib.ts\n', stmt('E1')))
		expect(refused({ keys: keys(['0037-keys', 'lib']) }).refused[0]?.reason).toContain('would name both')
		const r = refused({ keys: keys(['0037-keys', 'adr-0037'], ['0099-none', 'x']) })
		expect(r.refused[0]?.reason).toContain('0099-none')
	})
})

describe('write every file or none (spec-integrity#R320)', () => {
	it('E9: a dry run tells what a run would write, and writes nothing', () => {
		const before = tree()
		const r = migrateRecords(root, { dryRun: true })
		expect(tree()).toEqual(before)
		expect(r).toMatchObject({ written: false, changed: [A], entries: 3 })
		expect(r.message).toContain('would rewrite')
	})
	it('E10: a failure partway restores each file it wrote', () => {
		put('src/b.spec.md', old('imports:\n  lib: ./lib.ts\n', stmt('E1')))
		const before = tree()
		let n = 0
		expect(() =>
			migrateRecords(root, {
				write: (path, text) => {
					if (++n === 2) throw new Error('disk full')
					writeFileSync(path, text)
				},
			}),
		).toThrow('disk full')
		expect(tree()).toEqual(before)
	})
	it('E11: a failure the project had before the run does not stop it, and stays', () => {
		put('src/b.spec.md', old('imports:\n  lib: ./lib.ts\n', stmt('E1', 'sdd.from: gone#R1')))
		expect(migrateRecords(root).written).toBe(true)
		expect(checkProject(root).failures.map((f) => [f.file, f.kind])).toEqual([['src/b.spec.md', 'invalid-reference']])
	})
	it('E12: an item in a form before the keyed ones that is read through a record written as a list stops the run, and names refs-migrate', () => {
		put(A, old('implements:\n  - ../.agents/spec/README.md\n', stmt('E1', 'sdd.from: parent R1')))
		const r = refused()
		expect(r.refused).toEqual([{ file: A, line: 10, reason: expect.stringContaining('rules.mjs refs-migrate') }])
	})
})

describe('the skill script (spec-integrity#R342)', () => {
	it('E13: rules.mjs migrate --records gives the result of migrateRecords, exits 0, 1 when it is refused, and 2 for a wrong usage', () => {
		const script = join(import.meta.dirname, '../../skills/spec-controller/scripts/rules.mjs')
		const run = (...args: string[]) => {
			const r = spawnSync('node', [script, 'migrate', ...args], { cwd: root, encoding: 'utf8' })
			return { status: r.status, out: r.stdout.startsWith('{') ? JSON.parse(r.stdout) : r.stdout }
		}
		put('src/b.spec.md', old('imports:\n  0037-keys: ../docs/0037-keys.md\n', stmt('E1', 'sdd.from: 0037-keys')))
		const no = run('--records')
		expect(no.status).toBe(1)
		expect(no.out).toMatchObject({ written: false, refused: [{ file: 'src/b.spec.md' }] })
		expect(run('--records', '--key', 'nope').status).toBe(2)
		expect(run('--key', '0037-keys=adr-0037').status).toBe(2)
		const dry = run('--records', '--key', '0037-keys=adr-0037', '--dry-run', root)
		expect(dry).toMatchObject({ status: 0, out: { written: false, entries: 4 } })
		const ok = run('--records', '--key', '0037-keys=adr-0037')
		expect(ok).toMatchObject({ status: 0, out: { written: true, entries: 4 } })
		expect(get('src/b.spec.md')).toContain('sdd.from: adr-0037 -->')
	})
})

describe('the test names a migrated key is written in (spec-integrity#R387)', () => {
	it('E6: the title itself is rewritten, not the same words written before it on the line', () => {
		put(
			'src/b.spec.md',
			old('imports:\n  x: ../.agents/spec/README.md\ntests:\n  - b.test.ts\n', stmt('E1', 'sdd.from: x#R2')),
		)
		put('src/b.test.ts', "it.each([['x#R2']])('x#R2', () => {})\n")
		const r = migrateRecords(root, { keys: keys(['x', 'design']) })
		expect(r.written, JSON.stringify(r.refused)).toBe(true)
		expect(get('src/b.test.ts')).toBe("it.each([['x#R2']])('design#R2', () => {})\n")
	})
})
