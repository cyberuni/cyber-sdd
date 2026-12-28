// `from`, the instruction language's key for a source, against `sdd.from`, its old name (cyber-sdd#405): each command of
// rules.mjs runs on the same project written each way, and gives the same result; what it writes holds `from`.
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'

const SCRIPT = resolve(import.meta.dirname, '../../skills/spec-controller/scripts/rules.mjs')
const SPEC = '.agents/spec/README.md'
const OTHER = '.agents/spec/other/README.md'
const CODE = 'src/a.spec.md'

type Key = 'from' | 'sdd.from'
const roots: string[] = []
afterEach(() => {
	for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true })
})

/** A project whose every source is written with `key`. */
function project(key: Key): string {
	const root = realpathSync(mkdtempSync(join(tmpdir(), 'from-key-')))
	roots.push(root)
	const put = (path: string, text: string) => {
		mkdirSync(dirname(join(root, path)), { recursive: true })
		writeFileSync(join(root, path), text)
	}
	put('package.json', '{}\n')
	put(
		SPEC,
		`---
metadata:
  ail: "0.1"
---

# T

## Use cases

### **UC1** — Keep a note (A1)
<!-- ail -->

(decided)

- Success (decided) kept.
  <!-- ail -->

## Requirements

- **R1** (decided) one.
  <!-- ail -->
- **R2** (derived) two.
  <!-- ail ${key}: R1, UC1 -->
- **R3** (derived) three.
  <!-- ail ${key}: R1, R1, R2 -->
- **R4** (decided) four.
  <!-- ail -->
`,
	)
	put(
		OTHER,
		`---
metadata:
  ail: "0.1"
  ail.imports.spec: ../README.md
---

# Other

## Requirements

- **R9** (derived) nine.
  <!-- ail ${key}: spec#{R1, R2} -->
`,
	)
	put(
		CODE,
		`---
metadata:
  ail: "0.1"
  ail.imports.spec: ../.agents/spec/README.md
---

# A

## Criteria

- **E1** (derived) one.
  <!-- ail ${key}: spec#R2 -->
- **E2** (derived) two.
  <!-- ail ${key}: ../.agents/spec/other/README.md#R9 -->
`,
	)
	return root
}

/** Every file of the project but the record of what it was, each annotation's `sdd.from` written `from`. */
const files = (root: string): Record<string, string> =>
	Object.fromEntries(
		readdirSync(root, { recursive: true, withFileTypes: true })
			.filter((f) => f.isFile())
			.map((f) => join(f.parentPath, f.name))
			.sort()
			.map((f) => [f.slice(root.length + 1), readFileSync(f, 'utf8').replaceAll('sdd.from: ', 'from: ')]),
	)

function run(root: string, args: string[]) {
	const r = spawnSync(process.execPath, [SCRIPT, ...args], { cwd: root, encoding: 'utf8' })
	const said = (text: string) => text.replaceAll(root, '<root>')
	return { code: r.status, out: said(r.stdout), err: said(r.stderr) }
}

/** Runs the calls on the project written each way, and asserts the two give the same results and files. */
function same(...calls: string[][]) {
	const written = (key: Key) => {
		const root = project(key)
		return { root, results: calls.map((args) => run(root, args)), files: files(root) }
	}
	const now = written('from')
	const old = written('sdd.from')
	expect(now.results).toEqual(old.results)
	expect(now.files).toEqual(old.files)
	return { ...now, old }
}

/** The text of a file of a project as it is on disk. */
const text = (root: string, path: string) => readFileSync(join(root, path), 'utf8')

const decided = ['--decided-by', 'Council 2026-01-01']

describe('rules.mjs reads `from` as it reads `sdd.from`', { timeout: 60_000 }, () => {
	it.each([
		['lint', ['lint', SPEC]],
		['statement', ['statement', '- **R9** (derived) nine.', '  <!-- ail KEY: R1 -->']],
		['check-spec', ['check-spec']],
		['check', ['check', '.agents/spec', '--tests', 'src']],
		['read', ['read', `${SPEC}#R3`]],
		['facts', ['facts', SPEC]],
		['ready', ['ready', SPEC]],
		['hold', ['hold', `${SPEC}#R2`]],
		['format', ['format']],
		['compact', ['compact', `${SPEC}#R2`, '--record', 'why.']],
		['remove', ['remove', `${SPEC}#R1`, '--successor', 'R4', ...decided]],
		['remove with no successor', ['remove', `${SPEC}#R1`, '--successor', 'none', ...decided]],
		['renumber', ['renumber', `${SPEC}#R2`, 'R7']],
		['move-statement', ['move-statement', `${SPEC}#R2`, OTHER]],
		['move', ['move', '.agents/spec/other', '.agents/spec/else']],
		['remove-spec', ['remove-spec', '.agents/spec/other', '--reason', 'gone.']],
		['entry rekey', ['entry', 'rekey', OTHER, 'spec', 'root']],
		['update text', ['update', `${SPEC}#R2`, '--text', 'new two.']],
		['update --remove-from', ['update', `${SPEC}#R2`, '--remove-from', 'UC1']],
		[
			'update --state',
			['update', `${SPEC}#R4`, '--state', 'derived', ...decided.map((a, i) => (i ? a : '--add-decided-by'))],
		],
	])('%s', (name, args) => {
		if (name === 'statement') {
			const [now, old] = (['from', 'sdd.from'] as const).map((key) =>
				run(
					project(key),
					args.map((a) => a.replace('KEY', key)),
				),
			)
			expect(now?.code).toBe(0)
			expect(now).toEqual(old)
			return
		}
		const r = same(args)
		expect(r.results[0]?.err).not.toContain('is not a key')
		expect(r.results[0]?.out).not.toContain('is not a key')
	})

	it('verify-urls: a URL a `from` holds is one it checks', () => {
		const [now, old] = (['from', 'sdd.from'] as const).map((key) => {
			const root = project(key)
			writeFileSync(join(root, SPEC), text(root, SPEC).replace('R1, UC1 -->', 'R1, http://127.0.0.1:9/a -->'))
			return run(root, ['verify-urls'])
		})
		expect(now?.out).toContain('127.0.0.1:9')
		expect(now).toEqual(old)
	})

	it('hash: the use cases a `from` cites are part of what a spec says', () => {
		same(['hash', '--input', `statements:${SPEC}`])
	})
})

describe('a command of rules.mjs that writes a source writes `from`', { timeout: 60_000 }, () => {
	const written = (root: string, path: string) =>
		text(root, path)
			.match(/<!-- ail [^>]*-->/g)
			?.join('\n') ?? ''

	it('create', () => {
		const { root } = same([
			'create',
			SPEC,
			'--section',
			'Requirements',
			'--prefix',
			'R',
			'--state',
			'derived',
			'--text',
			'five.',
			'--from',
			'R1',
			'--record',
			'why.',
		])
		expect(written(root, SPEC)).toContain('<!-- ail from: R1 -->')
	})
	it('create-spec project', () => {
		const { root } = same([
			'create-spec',
			'project',
			'new',
			'--title',
			'New',
			'--outcome',
			'out.',
			'--state',
			'derived',
			'--from',
			'../README.md#R1',
		])
		expect(written(root, '.agents/spec/new/spec.md')).toContain('from: ../README.md#R1')
		expect(text(root, '.agents/spec/new/spec.md')).not.toContain('sdd.from')
	})
	it('create refuses a use of both keys it did not write, and keeps every item of both', () => {
		const root = project('sdd.from')
		const file = join(root, SPEC)
		writeFileSync(file, text(root, SPEC).replace('sdd.from: R1, UC1', 'from: R1; sdd.from: R1, UC1'))
		expect(run(root, ['lint', SPEC]).code).toBe(0)
		expect(run(root, ['update', `${SPEC}#R2`, '--add-from', 'R4']).code).toBe(0)
		expect(written(root, SPEC)).toContain('<!-- ail from: R1, UC1, R4 -->')
	})
	it.each([
		['update --add-from', ['update', `${SPEC}#R2`, '--add-from', 'R4'], SPEC, 'from: R1, UC1, R4'],
		['update --remove-from', ['update', `${SPEC}#R2`, '--remove-from', 'UC1'], SPEC, 'from: R1 -->'],
		['format', ['format'], SPEC, 'from: R1, R2 -->'],
		['renumber', ['renumber', `${SPEC}#R2`, 'R7'], SPEC, 'from: R1, R1, R7'],
		['remove', ['remove', `${SPEC}#R1`, '--successor', 'R4', ...decided], SPEC, 'from: R4'],
		['move-statement', ['move-statement', `${SPEC}#R2`, OTHER], CODE, 'from: '],
		['entry rekey', ['entry', 'rekey', OTHER, 'spec', 'root'], OTHER, 'from: root#{R1, R2}'],
		['move', ['move', '.agents/spec/other', '.agents/spec/else'], CODE, 'from: '],
	])('%s', (_name, args, path, holds) => {
		for (const key of ['from', 'sdd.from'] as const) {
			const root = project(key)
			const before = text(root, path)
			const r = run(root, args)
			expect(r.err).toBe('')
			expect(r.code).toBe(0)
			const after = written(root, path)
			expect(after).toContain(holds)
			// A line the command rewrote holds no old name; one it left alone keeps what it had.
			const rewritten = text(root, path)
				.split('\n')
				.filter((line) => !before.split('\n').includes(line))
			expect(rewritten.join('\n')).toContain('from: ')
			expect(rewritten.join('\n')).not.toContain('sdd.from')
		}
	})
})
