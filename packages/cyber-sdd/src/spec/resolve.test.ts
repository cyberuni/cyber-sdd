import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { overlay } from './files.js'
import { isBareId, makeResolver, packageRootOf, specFiles } from './resolve.js'

let root: string
const put = (path: string, text = '') => {
	mkdirSync(dirname(join(root, path)), { recursive: true })
	writeFileSync(join(root, path), text)
}
/** A project spec holding the given IDs as statements. */
const holding = (...ids: string[]) =>
	`<!-- ail 1.0 -->\n\n# S\n\n${ids.map((id) => `- ${id} (approved) text.\n  <!-- ail id: ${id} -->`).join('\n')}\n`
const DESIGN = '.agents/spec/README.md'
const why = (item: string, file = DESIGN, removed?: Map<string, Set<string>>) =>
	makeResolver(root, removed).why(item, join(root, file))

beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'resolve-'))
	put('package.json', '{}\n')
	put(DESIGN, holding('R1', 'R2', 'R3', 'G1', 'UC1'))
	put('.agents/spec/feat/README.md', holding('R9'))
	put('src/a.ts', 'export const a = 1\n')
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

describe('whether an item of sdd.from or sdd.serves resolves (project-spec#R295)', () => {
	it('E1: a decision, a finding, a commit, a reference, a URL, and Council and a date resolve by their form', () => {
		for (const item of [
			'Q1 O2',
			'cyber-sdd#289 Q65 O189',
			'F84',
			'cyber-sdd#289 F4 O3',
			'J12',
			'deadbeef1',
			'cyber-sdd#289',
			'https://example.com/a',
			'Council 2026-12-18',
		])
			expect(why(item), item).toBeUndefined()
		// R532: a list identifier takes no letter suffix, so no decision ID does
		for (const item of ['F4b', 'cyber-sdd#289 F4b O3']) expect(why(item), item).not.toBeUndefined()
		expect(why('1234567')).not.toBeUndefined()
	})
	it('E2: an ID, a wildcard, and a range resolve when the spec, its parent, or its children define them', () => {
		expect(why('R1')).toBeUndefined()
		expect(why('UC*')).toBeUndefined()
		expect(why('R1 to R3')).toBeUndefined()
		expect(why('R9', DESIGN)).toBeUndefined()
		expect(why('R77')).toBe('R77 is no item of the spec, its parent, or its children')
		expect(why('K*')).toBe('K* is no item of the spec, its parent, or its children')
		expect(why('R1 to R77')).toBe('an end of the range R1 to R77 is no item of the spec, its parent, or its children')
		// a code spec reaches the project spec it implements
		put('src/a.spec.md', '---\nimplements:\n  - ../.agents/spec/README.md\n---\n\n# A\n')
		expect(why('R2', 'src/a.spec.md')).toBeUndefined()
		expect(why('R9', 'src/a.spec.md')).not.toBeUndefined()
	})
	it('E3: an ID qualified by parent, a path, or a spec name resolves in what it names', () => {
		put('src/a.spec.md', '---\nimplements:\n  - ../.agents/spec/README.md\n---\n\n# A\n')
		put('src/b.spec.md', holding('E4'))
		expect(why('parent R1', 'src/a.spec.md')).toBeUndefined()
		expect(why('`src/b.spec.md` E4', 'src/a.spec.md')).toBeUndefined()
		expect(why('b E4', 'src/a.spec.md')).toBeUndefined()
		expect(why('parent R77', 'src/a.spec.md')).toBe('R77 is no item of parent')
		expect(why('nowhere R1', 'src/a.spec.md')).toBe('nowhere names no spec or file')
	})
	it('E3: a file name or a path qualifier matches whole path parts, not the end of another name', () => {
		put('src/ab.spec.md', holding('E7'))
		put('src/a.spec.md', '---\nimplements:\n  - ../.agents/spec/README.md\n---\n\n# A\n')
		expect(why('b.spec.md E7', 'src/a.spec.md')).toBe('b.spec.md names no spec or file')
		expect(why('ab.spec.md E7', 'src/a.spec.md')).toBeUndefined()
	})
	it('E3: a qualifier with folders matches the whole path, not its file name alone', () => {
		put('src/a.spec.md', '---\nimplements:\n  - ../.agents/spec/README.md\n---\n\n# A\n')
		put('src/b.spec.md', holding('E4'))
		expect(why('nowhere/b.spec.md E4', 'src/a.spec.md')).toBe('nowhere/b.spec.md names no spec or file')
		expect(why('src/b.spec.md E4', 'src/a.spec.md')).toBeUndefined()
	})
	it('E4: a path resolves when the file exists under the package root', () => {
		expect(why('src/a.ts')).toBeUndefined()
		expect(why('src/missing.ts')).toBe('src/missing.ts is no file under the package root')
	})
	it('E4: a path that starts with ../ resolves relative to the package root', () => {
		const outside = join(dirname(root), `${root.split('/').pop()}-outside.md`)
		writeFileSync(outside, '# outside\n')
		try {
			expect(why(`../${outside.split('/').pop()}`)).toBeUndefined()
			expect(why('../no-such-file.md')).toBe('../no-such-file.md is no file under the package root')
		} finally {
			rmSync(outside, { force: true })
		}
	})
	it('E4: a folder is no file, so a path that names one has the reason', () => {
		expect(why('src/')).toBe('src/ is no file under the package root')
		expect(why('.agents/spec')).toBe('.agents/spec is no file under the package root')
	})
	it('E5: any other item, and an empty one, has a reason', () => {
		expect(why('not a thing')).toBe(
			'not a thing is neither an ID, a path, a decision, a commit, a reference, a URL, nor a Council date',
		)
		expect(why('  ')).toBe('it is empty')
	})
	it('E6: an ID the migration removes from a file no longer resolves there', () => {
		const removed = new Map([[join(root, DESIGN), new Set(['R2'])]])
		expect(why('R2', DESIGN, removed)).toBe('R2 is no item of the spec, its parent, or its children')
		expect(why('R1', DESIGN, removed)).toBeUndefined()
	})
	it('E7: the spec files of a folder are its specs and project-spec Markdown, in name order, with records and stubs left out', () => {
		put('src/b.spec.md', holding('E1'))
		put('src/a.spec.md', holding('E1'))
		put('src/a.changes.md', '# Changes\n')
		put('.agents/spec/changes.md', '# Changes\n')
		put('skills/s/evals/stubs/x.spec.md', 'a reply\n')
		for (const skipped of ['node_modules', 'dist', '.git', '.turbo']) put(`${skipped}/p/z.spec.md`, 'skipped\n')
		put('docs/readme.md', 'not a spec\n')
		expect(specFiles(root).map((p) => p.slice(root.length + 1))).toEqual([
			'.agents/spec/feat/README.md',
			'.agents/spec/README.md',
			'src/a.spec.md',
			'src/b.spec.md',
		])
		expect(specFiles(join(root, 'nowhere'))).toEqual([])
	})
	it('E7: a record file counts only beside its spec, by where it sits and not by its name', () => {
		put('.agents/spec/stray/changes.md', '# Notes\n')
		put('.agents/spec/feat/changes.md', '# Changes\n')
		const found = specFiles(root).map((p) => p.slice(root.length + 1))
		expect(found).toContain('.agents/spec/stray/changes.md')
		expect(found).not.toContain('.agents/spec/feat/changes.md')
	})
	it('E2: the project spec a code spec implements is read from CRLF front matter too', () => {
		put('src/crlf.spec.md', '---\r\nimplements:\r\n  - ../.agents/spec/README.md\r\n---\r\n\r\n# A\r\n')
		expect(why('R2', 'src/crlf.spec.md')).toBeUndefined()
	})
	it('E8: the package root is the nearest folder with a package.json, and a bare ID is no decision', () => {
		put('pkg/package.json', '{}\n')
		put('pkg/src/x.md')
		expect(packageRootOf(join(root, 'pkg/src/x.md'))).toBe(join(root, 'pkg'))
		expect(packageRootOf(join(root, 'src/a.ts'))).toBe(root)
		// no package.json above the file: the file's own folder
		expect(packageRootOf('/no-project/a/b/x.md', () => false)).toBe('/no-project/a/b')
		// or, for a file under .agents/spec/, the folder that holds it
		expect(packageRootOf(join(root, '.agents/spec/a/b/spec.md'), () => false)).toBe(root)
		mkdirSync(join(root, 'plain/.agents/spec'), { recursive: true })
		expect(packageRootOf(join(root, 'plain/src/a.spec.md'), () => false)).toBe(join(root, 'plain'))
		expect(isBareId('R12')).toBe(true)
		expect(isBareId('E3-E1')).toBe(true)
		expect(isBareId('Q12')).toBe(false)
		expect(isBareId('F4b')).toBe(false)
		expect(isBareId('src/a.ts')).toBe(false)
	})
})

describe('resolving an item through the keys a file declares (spec-integrity#R341, spec-integrity#R435, spec-integrity#R445, spec-integrity#R446, spec-integrity#R481, spec-integrity#R490, spec-integrity#R499, spec-integrity#R500, spec-integrity#R517, spec-integrity#R528)', () => {
	const CITING = '.agents/spec/feat/README.md'
	const front = (records: string) => `---\nmetadata:\n  ail: "1.0"\n${records}---\n\n# F\n`
	const doc = (records: string) => put(CITING, front(records))
	const item = (it: string, ctx: 'from' | 'serves' | 'decided-by' = 'from', file = CITING) =>
		makeResolver(root).resolveItem(it, join(root, file), ctx)
	const ok = (it: string, ctx: 'from' | 'serves' | 'decided-by' = 'from', file = CITING) => {
		const r = item(it, ctx, file)
		if (!r.ok) throw new Error(`${it}: ${r.why}`)
		return r
	}
	const no = (it: string, ctx: 'from' | 'serves' | 'decided-by' = 'from', file = CITING) => {
		const r = item(it, ctx, file)
		expect(r.ok, it).toBe(false)
		return r.ok ? '' : r.why
	}
	beforeEach(() => {
		put(
			'.agents/spec/README.md',
			holding('R1', 'R2', 'R3', 'R4', 'R5', 'UC20', 'UC21', 'UC21.1', 'UC21.2', 'UC22', 'G5'),
		)
		put('src/spec/migrate.spec.md', holding('E1'))
		put(
			'dossier/evidence.md',
			'---\nmetadata:\n  ail: "1.0"\n---\n\n- **E07**: a\n- E08 b\n- E08 c\n- inline mention of E09 only\n',
		)
		put('dossier/plain.md', '- E07: a\n')
	})

	it('E9: a key resolves to the ID of the file it names, and an undeclared key does not', () => {
		doc('  ail.imports.spec: ../README.md\n')
		expect(ok('spec#R2').covers).toEqual([{ file: join(root, '.agents/spec/README.md'), id: 'R2' }])
		expect(no('spec#R77')).toContain('R77 is no item')
		expect(no('other#R2')).toContain('other is no key')
	})
	it('E9: a key of either record is read in every list', () => {
		doc('  ail.implements.root: ../README.md\n  ail.imports.research: ../../../dossier/evidence.md\n')
		for (const list of ['from', 'serves', 'decided-by'] as const) {
			ok('root#R3', list)
			ok('research#E07', list)
		}
		expect(no('nokey#E07')).toContain('no key')
	})
	it('E10: a braced group resolves member by member, and an empty or bad one does not', () => {
		doc('  ail.imports.spec: ../README.md\n')
		expect(ok('spec#{R1, R2}').covers).toHaveLength(2)
		expect(ok('spec#{R1..R3, R5}').covers).toHaveLength(4)
		no('spec#{}')
		no('spec#{R1, R77}')
		no('spec#R1..R5')
		no('spec#K1..spec#K11')
		no('spec#{R1, }')
	})
	it('E11: a bare key names the whole file in from and serves, and is no form in decided-by', () => {
		doc('  ail.imports.spec: ../README.md\n  ail.imports.research: ../../../dossier/evidence.md\n')
		expect(ok('spec').covers).toBe('wholeFile')
		expect(ok('spec', 'serves').covers).toBe('wholeFile')
		ok('research')
		no('spec', 'decided-by')
		doc('  ail.imports.spec: ../gone.md\n')
		no('spec')
	})
	it('E12: a path from `./` or `../` resolves from the citing folder, and the file must hold the ID', () => {
		doc('')
		ok('../../../src/spec/migrate.spec.md#E1')
		ok('../README.md#R1')
		no('../../../src/spec/migrate.spec.md#E9')
		no('../nowhere.md#R1')
		put('.agents/spec/feat/x.md', holding('R6'))
		ok('./x.md#R6')
		ok('./x.md')
		ok('../README.md#{R1, R2}')
	})
	it('E13: a path with no `./` resolves from the skill root, and outside a skill from the citing folder', () => {
		put('skills/s/SKILL.md', '# S\n')
		put('skills/s/references/x.md', '---\nmetadata:\n  ail: "1.0"\n---\n\n- R3: a\n')
		put('skills/s/references/y.md', '# y\n')
		ok('references/x.md#R3', 'from', 'skills/s/references/y.md')
		ok('references/x.md#R3', 'from', 'skills/s/SKILL.md')
		no('references/x.md#R4', 'from', 'skills/s/SKILL.md')
		put('.agents/spec/feat/z/x.md', holding('R8'))
		doc('')
		ok('z/x.md#R8')
	})
	it('E14: ~/ resolves from the home folder, and a path starting / never resolves', () => {
		const abs = join(root, 'src/a.ts')
		expect(no(abs)).toContain('absolute')
		expect(no('/#R1')).toContain('absolute')
		doc('')
		expect(no('~/no-such-dir-for-this-test/n.md#R2')).toContain('no file')
		const home = process.env.HOME
		process.env.HOME = join(root, 'home')
		try {
			put('home/n.md', holding('R2'))
			ok('~/n.md#R2')
		} finally {
			if (home === undefined) delete process.env.HOME
			else process.env.HOME = home
		}
	})
	it('E15: a path that leaves the project does not resolve, and a legacy package-root path still does', () => {
		const outside = join(dirname(root), `${root.split('/').pop()}-o.md`)
		writeFileSync(outside, holding('R1'))
		try {
			doc('')
			expect(no(`../../../../${outside.split('/').pop()}#R1`)).toContain('leaves the project')
			expect(no(`../../../../${outside.split('/').pop()}#R1`, 'from')).toBeDefined()
			// legacy: a package-root path with no fragment still resolves
			ok('src/a.ts')
		} finally {
			rmSync(outside, { force: true })
		}
	})
	it('E16: a URL is accepted by its form', () => {
		doc('')
		ok('https://agentskills.io/specification')
		ok('https://x.test/a.md#R1', 'decided-by')
	})
	it('E17: a range covers the IDs at its ends level of one file, a hyphen reads as `..`, and a bad range does not resolve', () => {
		doc('  ail.imports.spec: ../README.md\n')
		put(CITING, `${front('  ail.imports.spec: ../README.md\n')}\n- R1 (approved) a.\n  <!-- ail id: R1 -->\n`)
		expect(ok('spec#{UC20..UC22}').covers).toHaveLength(3)
		expect(ok('spec#{UC21.1..UC21.2}').covers).toHaveLength(2)
		expect(ok('spec#{R1-R3}').covers).toHaveLength(3)
		no('spec#{R5..R3}')
		no('spec#{R5-R3}')
		no('spec#{R1..G5}')
		no('spec#{R1-G5}')
		no('spec#{UC20..UC21.2}')
		no('spec#{R1..R9}')
		expect(ok('R1..R1').covers).toHaveLength(1)
		no('R5..R3')
		no('R1-G5')
	})
	it('E17: a range covers the IDs the file declares between its ends, and a gap is no failure (spec-integrity#R490)', () => {
		doc('  ail.imports.spec: ../README.md\n')
		put('.agents/spec/gap.md', holding('R1', 'R3', 'R4', 'R6', 'UC2', 'UC4'))
		put(CITING, `${front('  ail.imports.gap: ../gap.md\n')}\n- R1 (approved) a.\n  <!-- ail id: R1 -->\n`)
		const ids = (item: string) => (ok(item).covers as { id: string }[]).map((c) => c.id)
		expect(ids('gap#{R1..R6}')).toEqual(['R1', 'R3', 'R4', 'R6'])
		expect(ids('gap#{UC2..UC4}')).toEqual(['UC2', 'UC4'])
		expect(no('gap#{R1..R5}')).toContain('R5')
		expect(no('gap#{R2..R6}')).toContain('R2')
	})
	it('E17: digits compare as written, so a padded range covers nothing of an unpadded one', () => {
		doc('')
		put('.agents/spec/lab.md', holding('R01', 'R02', 'R03'))
		put(CITING, `${front('  ail.imports.lab: ../lab.md\n')}\n- R1 (approved) a.\n  <!-- ail id: R1 -->\n`)
		expect((ok('lab#{R01..R03}').covers as { id: string }[]).map((c) => c.id)).toEqual(['R01', 'R02', 'R03'])
		no('lab#{R1..R3}')
	})
	it('E17: a range counts the level by its dots', () => {
		doc('')
		put('.agents/spec/dot.md', holding('D2', 'D2.1', 'D2.3', 'D2.4'))
		put(CITING, `${front('  ail.imports.dot: ../dot.md\n')}\n- R1 (approved) a.\n  <!-- ail id: R1 -->\n`)
		expect((ok('dot#{D2.1..D2.4}').covers as { id: string }[]).map((c) => c.id)).toEqual(['D2.1', 'D2.3', 'D2.4'])
	})
	it('E18: a non-spec file declares an item only when it opts in, and a duplicate or inline label does not resolve', () => {
		doc('  ail.imports.evidence: ../../../dossier/evidence.md\n  ail.imports.plain: ../../../dossier/plain.md\n')
		ok('evidence#E07')
		expect(no('evidence#E08')).toContain('declared 2 times')
		expect(no('evidence#E09')).toContain('no item')
		expect(no('evidence#E7')).toContain('no item')
		expect(no('plain#E07')).toContain('not opted in')
		expect(no('plain#E07')).toContain('plain.md')
		expect(no('evidence#{E1..E5}')).toContain('no item')
		ok('../../../dossier/evidence.md#E07')
		// a comment line opts a file in as `metadata.ail` does, and a range reads in any AIL file (cyber-sdd#304 Q16)
		put('dossier/commented.md', '<!-- ail 1.0 -->\n\n# C\n\n- E1 a\n- E2 b\n- E3 c\n')
		doc(
			'  ail.imports.c: ../../../dossier/commented.md\n  ail.imports.evidence: ../../../dossier/evidence.md\n  ail.imports.plain: ../../../dossier/plain.md\n',
		)
		ok('c#E1')
		expect(ok('c#{E1..E3}').covers).toHaveLength(3)
		expect(no('c#{E1..E4}')).toContain('E4 is no item')
		expect(no('plain#E07')).toContain('not opted in')
		expect(no('../../../dossier/plain.md#E07')).toContain('not opted in')
	})
	it('E19: in sdd.decided-by, a key of either record reads, an issue or a merge request needs a URL entry, and a bare key is no form', () => {
		doc(
			'  ail.imports.spec: ../README.md\n  ail.imports.research: ../../../dossier/evidence.md\n  ail.imports.repo: https://github.com/o/r\n',
		)
		ok('research#E07', 'decided-by')
		ok('research#{E07}', 'decided-by')
		ok('spec#R1', 'decided-by')
		no('research', 'decided-by')
		ok('repo#12', 'decided-by')
		ok('repo#12 {Q1, O2}', 'decided-by')
		ok('repo!12', 'decided-by')
		ok('repo!12 {Q1, O2}', 'decided-by')
		ok('Council 2026-12-09 {Q227, O353}', 'decided-by')
		ok('Council', 'decided-by')
		ok('Council Q59', 'decided-by')
		ok('Council {Q59, F17, O55}', 'decided-by')
		expect(no('nokey#12 F54', 'decided-by')).toContain('no key')
		expect(no('nokey!12', 'decided-by')).toContain('no key')
		doc('  ail.imports.file: ../../../dossier/evidence.md\n')
		no('file#12', 'decided-by')
		no('file!12', 'decided-by')
	})
	it('E20: an item is read in one order: a declared key wins over a commit ID, a statement ID over a path', () => {
		doc('  ail.imports.a7982b5e: ../README.md\n')
		expect(ok('a7982b5e').covers).toBe('wholeFile')
		expect(ok('deadbeef1').covers).toEqual([])
		put(CITING, `${front('')}\n- UC24.24 (approved) a.\n  <!-- ail id: UC24.24 -->\n`)
		expect(ok('UC24.24').covers).toEqual([{ file: join(root, CITING), id: 'UC24.24' }])
	})
	it('E21: a key named parent that a file declares reads as any key, and the legacy parent forms still resolve', () => {
		doc('  ail.imports.parent: ../README.md\n')
		ok('parent#R1')
		put('src/a.spec.md', '---\nimplements:\n  - ../.agents/spec/README.md\n---\n\n# A\n')
		expect(ok('parent R1', 'from', 'src/a.spec.md')).toBeDefined()
		ok('R1 to R3', 'from', '.agents/spec/README.md')
	})
	it('E22: a path to no file and an item of no kind are unrecognized, an item something lacks is not', () => {
		const r = makeResolver(root)
		const at = join(root, DESIGN)
		expect(r.resolveItem('./nope.md', at)).toMatchObject({ ok: false, unrecognized: true })
		expect(r.resolveItem('what is this', at)).toMatchObject({ ok: false, unrecognized: true })
		expect(r.resolveItem('R77', at)).toEqual({ ok: false, why: expect.any(String) })
		const strict = makeResolver(root, new Map(), { legacy: false })
		expect(strict.resolveItem('R77', at)).toEqual({ ok: false, why: expect.any(String) })
		expect(strict.resolveItem('what this', at)).toMatchObject({ ok: false, unrecognized: true })
	})
	it('E23: with legacy off, a decision in sdd.from or sdd.serves and each legacy form are refused', () => {
		const strict = makeResolver(root, new Map(), { legacy: false })
		const at = join(root, DESIGN)
		for (const item of ['Q280', 'cyber-sdd#289', 'cyber-sdd#289 Q280', 'Council 2026-12-19']) {
			const r = strict.resolveItem(item, at, 'from')
			expect(r.ok, item).toBe(false)
			expect(strict.resolveItem(item, at, 'serves')).toMatchObject({ ok: false })
			if (!r.ok) expect(r.why).toContain(item === 'cyber-sdd#289' ? 'cyber-sdd is no key' : 'sdd.decided-by')
			expect(makeResolver(root).resolveItem(item, at).ok, `${item} by default`).toBe(true)
		}
		for (const item of ['R1 to R3', 'parent R1', 'src/a.ts']) expect(strict.resolveItem(item, at).ok, item).toBe(false)
		expect(strict.resolveItem('R1', at).ok).toBe(true)
		expect(strict.resolveItem('R1..R3', at).ok).toBe(true)
	})
	it('E29: an issue or a merge request is a source of sdd.from and sdd.serves by its shape, with no label, and needs a URL entry', () => {
		doc('  ail.imports.repo: https://github.com/o/r\n  ail.imports.file: ../../../dossier/evidence.md\n')
		const strict = makeResolver(root, new Map(), { legacy: false })
		const at = join(root, CITING)
		for (const list of ['from', 'serves'] as const) {
			for (const item of ['repo#12', 'repo!12'])
				expect(strict.resolveItem(item, at, list), item).toMatchObject({ ok: true })
			for (const item of [
				'repo#12 Q1',
				'repo!12 {Q1, O2}',
				'Council',
				'Council 2026-12-19',
				'file#12',
				'file!12',
				'nokey!12',
			])
				expect(strict.resolveItem(item, at, list), item).toMatchObject({ ok: false })
		}
	})
	it('E27: with legacy off, a wildcard UC* resolves by its form where the family holds a use case, and covers no statement', () => {
		const strict = makeResolver(root, new Map(), { legacy: false })
		const at = join(root, DESIGN)
		expect(strict.resolveItem('UC*', at)).toEqual({ ok: true, covers: [] })
		expect(strict.why('UC*', at)).toBeUndefined()
		expect(strict.names('UC*', at)).toEqual([])
		expect(strict.resolveItem('K*', at)).toMatchObject({ ok: false })
		put('.agents/spec/none/README.md', holding('R1'))
		expect(strict.resolveItem('UC*', join(root, '.agents/spec/none/README.md')).ok).toBe(true)
		put('lone/.agents/spec/README.md', holding('R1'))
		put('lone/package.json', '{}\n')
		expect(
			makeResolver(join(root, 'lone'), new Map(), { legacy: false }).resolveItem(
				'UC*',
				join(root, 'lone/.agents/spec/README.md'),
			),
		).toMatchObject({ ok: false })
	})
	it('E24: a record entry path names a file or says why it names none', () => {
		const r = makeResolver(root)
		const at = join(root, DESIGN)
		expect(r.entryWhy('./feat/README.md', at)).toBeUndefined()
		expect(r.entryWhy('https://example.com/x', at)).toBeUndefined()
		expect(r.entryWhy('./feat/nope.md', at)).toContain('is no file')
		expect(r.entryWhy('/abs/x.md', at)).toContain('absolute')
	})
	it('E28: a bare ID the citing file defines names its own statement alone, and the family is read only for another', () => {
		put('.agents/spec/feat/README.md', holding('R1', 'R9'))
		const r = makeResolver(root)
		const parent = join(root, DESIGN)
		const child = join(root, '.agents/spec/feat/README.md')
		expect(r.names('R1', parent)).toEqual([{ file: parent, id: 'R1' }])
		expect(r.names('R1', child)).toEqual([{ file: child, id: 'R1' }])
		expect(r.names('R9', parent)).toContainEqual({ file: child, id: 'R9' })
	})
	it('E25: names gives the statements an item names by its form, whether they exist, a range by its two ends', () => {
		put(
			'src/a.spec.md',
			'---\nmetadata:\n  ail.imports.spec: ../.agents/spec/README.md\n---\n\n- E1 (approved) t.\n  <!-- ail id: E1 -->\n',
		)
		const r = makeResolver(root)
		const at = join(root, 'src/a.spec.md')
		const design = join(root, DESIGN)
		expect(r.names('spec#R99', at)).toEqual([{ file: design, id: 'R99' }])
		expect(r.names('spec#{R1, R5..R9}', at)).toEqual(['R1', 'R5', 'R9'].map((id) => ({ file: design, id })))
		expect(r.names('R77', design)).toContainEqual({ file: design, id: 'R77' })
		expect(makeResolver(root, new Map(), { legacy: false }).names('R77', design)).toEqual([{ file: design, id: 'R77' }])
		const now = makeResolver(root, new Map(), { legacy: false })
		expect(now.names('R5..R9', design).map((x) => x.id)).toEqual(['R5', 'R9'])
		expect(r.names('R1 to R3', design).map((x) => x.id)).toContain('R3')
		expect(r.names('../.agents/spec/README.md#R42', at)).toEqual([{ file: design, id: 'R42' }])
		for (const item of ['spec', 'https://example.com/x#R1', 'Q280', 'abcdef1', 'spec#nope', ''])
			expect(r.names(item, at), item).toEqual([])
		expect(makeResolver(root, new Map(), { legacy: false }).names('R1 to R3', design)).toEqual([])
	})
	it('E26: the resolver reads each file through the file reader it is given, so an edit set in memory resolves as it would once written', () => {
		put(
			'src/a.spec.md',
			'---\nmetadata:\n  ail.imports.spec: ../.agents/spec/README.md\n---\n\n- E1 (approved) t.\n  <!-- ail id: E1 -->\n',
		)
		const design = join(root, DESIGN)
		const at = join(root, 'src/a.spec.md')
		expect(makeResolver(root).why('spec#R99', at)).toBeDefined()
		const text = readFileSync(design, 'utf8')
		const fs = overlay(new Map([[design, `${text}\n- R99 (approved) added.\n  <!-- ail id: R99 -->\n`]]))
		expect(makeResolver(root, new Map(), { fs }).why('spec#R99', at)).toBeUndefined()
		expect(makeResolver(root).why('spec#R99', at)).toBeDefined()
		expect(
			specFiles(root, overlay(new Map([[join(root, 'src/new.spec.md'), 'x']]))).map((f) => f.slice(root.length + 1)),
		).toContain('src/new.spec.md')
	})
})

describe('a realization and a declared file (spec-integrity#R484, spec-integrity#R339)', () => {
	const REAL = '.agents/spec/realization.md'
	const real = () => {
		put(REAL, holding('R7.1'))
		put('.agents/spec/README.md', holding('R1', 'R2', 'R3'))
	}
	it('E30: a bare ID in a realization names the project spec beside it, with no legacy reading too', () => {
		real()
		put(REAL, `${holding('R7.1')}\n## R9\n`)
		for (const legacy of [true, false]) {
			const r = makeResolver(root, undefined, { legacy })
			const at = join(root, REAL)
			expect(r.resolveItem('R1', at)).toEqual({ ok: true, covers: [{ file: join(root, DESIGN), id: 'R1' }] })
			expect(r.resolveItem('R1..R3', at)).toMatchObject({ ok: true })
			expect(r.names('R2', at)).toEqual([{ file: join(root, DESIGN), id: 'R2' }])
			// R9 is a heading of the realization and a statement of a child, and neither makes it resolve.
			expect(r.resolveItem('R9', at).ok).toBe(false)
		}
	})
	it("E31: a bare ID that a declared file also holds names the citing file's item and is not ambiguous", () => {
		put(
			'src/a.spec.md',
			`---\nmetadata:\n  ail: "1.0"\n  ail.implements.spec: ../.agents/spec/README.md\n---\n\n# A\n\n- R1 (approved) mine.\n  <!-- ail id: R1 -->\n`,
		)
		for (const legacy of [true, false])
			expect(makeResolver(root, undefined, { legacy }).resolveItem('R1', join(root, 'src/a.spec.md'))).toEqual({
				ok: true,
				covers: [{ file: join(root, 'src/a.spec.md'), id: 'R1' }],
			})
	})
})

describe('the label after a decision source (spec-integrity#R501, spec-integrity#R508)', () => {
	it('E32: a label is a list identifier, alone or in a braced group, and anything else is refused', () => {
		put('src/a.spec.md', `---\nmetadata:\n  ail: "1.0"\n  ail.imports.repo: https://github.com/o/r\n---\n\n# A\n`)
		const r = makeResolver(root, undefined, { legacy: false })
		const ok = (item: string) => r.resolveItem(item, join(root, 'src/a.spec.md'), 'decided-by').ok
		for (const item of [
			'repo#289',
			'repo#289 F54',
			'repo#289 {Q97, O245}',
			'repo!3 D2.1',
			'Council',
			'Council Q59',
			'Council 2026-12-09 {Q227, O353}',
		])
			expect(ok(item), item).toBe(true)
		for (const item of [
			'repo#289 banana',
			'repo#289 Q1 O2',
			'repo#289 F4b',
			'repo#289 {Q1, x}',
			'Council 2026-12-09 banana',
			'Council {}',
			'repo#289 {Q1}x',
		])
			expect(ok(item), item).toBe(false)
	})
})
