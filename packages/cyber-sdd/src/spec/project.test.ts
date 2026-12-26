import { spawnSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { checkFolder } from './folder-check.js'
import { checkProject } from './project.js'
import { REGISTRY_FILE, type Registry, serializeRegistry } from './registry.js'
import { updateStatement } from './statement-update.js'
import { updatedRegistry } from './update.js'

let root: string
const put = (path: string, text: string) => {
	mkdirSync(dirname(join(root, path)), { recursive: true })
	writeFileSync(join(root, path), text)
}
const stmt = (id: string, ann = '') => `- **${id}** (decided) text.\n  <!-- ail${ann === '' ? '' : ` ${ann}`} -->\n`
const spec = (records: string, ...items: string[]) =>
	`---\nmetadata:\n  ail: "1.0"\n${records}---\n\n# T\n\n${items.join('\n')}`
const markFile = (text: string) => text.replace('  ail: "1.0"\n', '  ail: "1.0"\n  sdd:\n    removing: "gone soon"\n')
const IMP = '  ail.imports.spec: ../.agents/spec/README.md\n'

beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'project-'))
	put('package.json', '{}\n')
	put('.agents/spec/README.md', spec('', stmt('R1'), stmt('R2')))
	put('src/a.spec.md', spec(IMP, stmt('E1', 'sdd.from: spec#R1')))
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

describe('the whole-project check of the spec reference graph (spec-integrity#R327, spec-integrity#R328, spec-integrity#R355, spec-integrity#R356, spec-integrity#R410)', () => {
	it('E1: a project with no invalid reference is valid, and a warning does not change that', () => {
		const r = checkProject(root)
		expect(r).toMatchObject({ valid: true, failures: [], warnings: [] })
		expect(r.outcome).toContain('valid')
		expect(r.outcome).not.toContain('not valid')
		put('.agents/spec/README.md', spec('', stmt('R1'), stmt('R2', 'sdd.removing: no longer wanted')))
		expect(checkProject(root).valid).toBe(true)
	})
	it('E2: each failure is named with its file, line, and kind, and the project is not valid', () => {
		put(
			'src/a.spec.md',
			spec(IMP, stmt('E1', 'sdd.from: spec#R9'), stmt('E2', 'sdd.from: ./nope.md'), stmt('E3', 'sdd.from: E3')),
		)
		put('src/b.spec.md', '<!-- ail 1.0 -->\n\n# B\n\n- E1 no state\n')
		const r = checkProject(root)
		expect(r.valid).toBe(false)
		expect(r.outcome).toContain('not valid')
		expect(r.failures.map((f) => [f.file, f.kind])).toEqual([
			['src/a.spec.md', 'invalid-reference'],
			['src/a.spec.md', 'unrecognized-reference'],
			['src/a.spec.md', 'self-citation'],
			['src/b.spec.md', 'unreadable'],
		])
		for (const f of r.failures) expect(f.line).toBeGreaterThan(0)
	})
	it('E2: a line whose label is close to a statement ID fails the check, and a field bullet does not (statement.spec.md E33)', () => {
		put(
			'src/b.spec.md',
			'<!-- ail 1.0 -->\n\n# B\n\n- E19a (derived, R1) text.\n- **K1. Aspect.** text.\n- Trigger (derived) text.\n  <!-- ail sdd.from: ./a.spec.md#E1 -->\n',
		)
		const r = checkProject(root)
		expect(r.valid).toBe(false)
		expect(r.failures.map((f) => [f.file, f.line, f.kind, f.message.split(' ')[0]])).toEqual([
			['src/b.spec.md', 5, 'unreadable', 'E19a:'],
			['src/b.spec.md', 6, 'unreadable', 'K1:'],
		])
	})
	it('E3: a part that names no spec file or folder is a failure and the set is not valid', () => {
		const r = checkProject(root, { parts: ['src/nope.spec.md', 'src/a.spec.md'] })
		expect(r.valid).toBe(false)
		expect(r.failures).toEqual([expect.objectContaining({ kind: 'unknown-part', file: 'src/nope.spec.md' })])
		expect(r.failures[0]?.message).toContain('names no spec file or folder')
		put('docs/readme.md', 'x\n')
		expect(checkProject(root, { parts: ['docs'] }).valid).toBe(false)
		expect(checkProject(root, { parts: ['src'] }).valid).toBe(true)
	})
	it('E4: only the parts are reported, and a citation outside a part resolves against the whole project', () => {
		put('src/b.spec.md', spec(IMP, stmt('E1', 'sdd.from: spec#R9')))
		const r = checkProject(root, { parts: ['src/a.spec.md'] })
		expect(r.valid).toBe(true)
		expect(checkProject(root, { parts: ['src/b.spec.md'] }).failures).toHaveLength(1)
		expect(checkProject(root, { parts: ['src/a.spec.md'] }).failures).toEqual([])
	})
	it('E5: a statement marked to be removed is a warning with its citers, or ready for the second removal', () => {
		put('.agents/spec/README.md', spec('', stmt('R1'), stmt('R2', 'sdd.removing: gone')))
		put('src/a.spec.md', spec(IMP, stmt('E1', 'sdd.from: spec#R1'), stmt('E2', 'sdd.serves: spec#{R2}')))
		const r = checkProject(root)
		expect(r.valid).toBe(true)
		expect(r.warnings).toEqual([
			expect.objectContaining({
				file: '.agents/spec/README.md',
				id: 'R2',
				citers: [{ kind: 'sdd.serves', file: 'src/a.spec.md', line: expect.any(Number) }],
			}),
		])
		put('src/a.spec.md', spec(IMP, stmt('E1', 'sdd.from: spec#R1')))
		const none = checkProject(root).warnings
		expect(none[0]?.citers).toEqual([])
		expect(none[0]?.message).toContain('second removal')
	})
	it('E6: a fixture tree under evals/files, a record file, and a file outside the spec set are not read', () => {
		put('evals/x/files/p/src/f.spec.md', spec('', stmt('E1', 'sdd.from: ./nope.md')))
		put('src/a.changes.md', '# Changes\n\n- E1 no state\n')
		put('docs/notes.md', '<!-- ail 1.0 -->\n\n- E1 no state\n')
		expect(checkProject(root).valid).toBe(true)
	})
	it('E7: a spec nested at any depth is read like any other', () => {
		put(
			'.agents/spec/a/b/c/README.md',
			spec('  ail.imports.spec: ../../../README.md\n', stmt('R1', 'sdd.from: spec#R77')),
		)
		const r = checkProject(root)
		expect(r.failures.map((f) => [f.file, f.kind])).toEqual([['.agents/spec/a/b/c/README.md', 'invalid-reference']])
	})
	it('E8: the same ID in two spec files is no failure', () => {
		put('.agents/spec/kid/README.md', spec('', stmt('R1'), stmt('R2')))
		expect(checkProject(root)).toMatchObject({ valid: true, failures: [] })
	})
	it('E9: the findings for a spec are those of the structural check 2', () => {
		put('.agents/spec/README.md', spec('', stmt('R1', 'sdd.from: R9'), stmt('R1')))
		const messages = checkProject(root)
			.failures.filter((f) => f.file === '.agents/spec/README.md')
			.map((f) => f.message)
		const v2 = checkFolder(join(root, '.agents/spec')).checks.find((c) => c.id === 'V2')
		expect(messages.length).toBeGreaterThan(0)
		for (const m of messages) expect(v2?.findings.map((f) => f.message)).toContain(m)
	})
	it('E10: a project with no registry is judged by its files and said to have none', () => {
		const r = checkProject(root)
		expect(r).toMatchObject({ valid: true, differences: [], registry: { state: 'none' } })
		expect(r.outcome).toContain('no registry exists')
	})
	it('E11: each difference is listed with its file, line, and held value, and the project stays valid', () => {
		const made = updatedRegistry(root, { history: () => [] }) as Registry
		put(REGISTRY_FILE, serializeRegistry(made))
		expect(checkProject(root)).toMatchObject({ valid: true, differences: [], registry: { state: 'ok' } })
		put('src/a.spec.md', spec(IMP, stmt('E1', 'sdd.from: spec#R2'), stmt('E2')))
		const r = checkProject(root)
		expect(r.valid).toBe(true)
		expect(r.outcome).toContain('2 differences')
		expect(r.differences.map((d) => [d.file, d.id, d.kind])).toEqual([
			['src/a.spec.md', 'E1', 'changed'],
			['src/a.spec.md', 'E2', 'new'],
		])
		expect(r.differences[0]).toMatchObject({ line: expect.any(Number), held: { references: [{ item: 'spec#R1' }] } })
		expect(checkProject(root, { parts: ['.agents'] }).differences).toEqual([])
	})
	it('E12: a registry that cannot be read is named, each invalid reference is still reported, and the project is not valid', () => {
		put(REGISTRY_FILE, '{ corrupt')
		expect(checkProject(root)).toMatchObject({ valid: false, registry: { state: 'corrupt' } })
		put('src/a.spec.md', spec(IMP, stmt('E1', 'sdd.from: spec#R9')))
		const r = checkProject(root)
		expect(r.failures.map((f) => f.kind).sort()).toEqual(['invalid-reference', 'registry'])
		expect(r.failures.find((f) => f.kind === 'registry')?.message).toContain(REGISTRY_FILE)
		expect(updatedRegistry(root)).toContain(REGISTRY_FILE)
	})
	it('E13: a statement the registry keeps marked, gone from the files, is a warning with its citers', () => {
		put(REGISTRY_FILE, serializeRegistry(updatedRegistry(root, { history: () => [] }) as Registry))
		put('.agents/spec/README.md', spec('', stmt('R2')))
		put('src/a.spec.md', spec(IMP, stmt('E1', 'sdd.from: spec#R1')))
		// The next command's update keeps R1, which E1 still cites, marked.
		put(REGISTRY_FILE, serializeRegistry(updatedRegistry(root, { history: () => [] }) as Registry))
		const r = checkProject(root)
		expect(r.valid).toBe(false)
		expect(r.warnings).toEqual([
			expect.objectContaining({
				file: '.agents/spec/README.md',
				id: 'R1',
				citers: [{ kind: 'sdd.from', file: 'src/a.spec.md', line: expect.any(Number) }],
			}),
		])
		expect(r.differences).toEqual([])
		put('src/a.spec.md', spec(IMP, stmt('E1')))
		const ready = checkProject(root).warnings
		expect(ready).toEqual([expect.objectContaining({ id: 'R1', citers: [] })])
		expect(ready[0]?.message).toContain('second removal')
	})
	it('E14: a citation of a statement the registry knows as removed is reported with its file and line', () => {
		put(REGISTRY_FILE, serializeRegistry(updatedRegistry(root, { history: () => [] }) as Registry))
		put('.agents/spec/README.md', spec('', stmt('R1')))
		put(REGISTRY_FILE, serializeRegistry(updatedRegistry(root, { history: () => [] }) as Registry))
		put('src/a.spec.md', spec(IMP, stmt('E1', 'sdd.from: spec#R2'), stmt('E2', 'sdd.from: spec#R7')))
		const r = checkProject(root)
		expect(r.valid).toBe(false)
		expect(r.failures.map((f) => [f.file, f.kind])).toEqual([
			['src/a.spec.md', 'removed-reference'],
			['src/a.spec.md', 'invalid-reference'],
		])
		expect(r.failures[0]?.line).toBeGreaterThan(0)
		expect(checkProject(root, { parts: ['src/a.spec.md'] }).failures[0]?.kind).toBe('removed-reference')
	})
	it('E15: updatedRegistry gives the registry the files hold, created with the history retired, and writes nothing', () => {
		const made = updatedRegistry(root, {
			history: (f) => (f === '.agents/spec/README.md' ? ['R1', 'R2', 'R8'] : []),
		}) as Registry
		expect(made.files['.agents/spec/README.md']).toEqual({
			statements: { R1: { references: [] }, R2: { references: [] } },
			retired: ['R8'],
		})
		expect(made.files['src/a.spec.md']?.statements.E1?.references).toEqual([
			{ list: 'sdd.from', item: 'spec#R1', resolved: ['.agents/spec/README.md#R1'] },
		])
		expect(checkProject(root).registry.state).toBe('none')
	})
	it('E16: rules.mjs check-spec prints the check and exits 0 when valid and 1 when not', () => {
		const script = join(import.meta.dirname, '../../skills/spec-controller/scripts/rules.mjs')
		const run = (...args: string[]) => spawnSync('node', [script, 'check-spec', ...args], { encoding: 'utf8' })
		const ok = run(root)
		expect(ok.status).toBe(0)
		expect(JSON.parse(ok.stdout)).toMatchObject({ valid: true })
		put('src/a.spec.md', spec(IMP, stmt('E1', 'sdd.from: spec#R9')))
		const bad = run(root)
		expect(bad.status).toBe(1)
		expect(JSON.parse(bad.stdout).failures[0]).toMatchObject({ kind: 'invalid-reference' })
		expect(run(root, '--part', 'src/nope.spec.md').status).toBe(1)
	})
	it('E17: a spec file marked to be removed is a warning with each entry and citer that remains, or ready for the second removal when none does, and the project stays valid (spec-integrity#R496)', () => {
		put('.agents/spec/README.md', markFile(spec('', stmt('R1'), stmt('R2'))))
		const r = checkProject(root)
		expect(r.valid).toBe(true)
		expect(r.warnings).toEqual([
			expect.objectContaining({
				kind: 'file',
				file: '.agents/spec/README.md',
				citers: [
					{ kind: 'entry', file: 'src/a.spec.md', line: 4 },
					{ kind: 'key-item', file: 'src/a.spec.md', line: expect.any(Number) },
					{ kind: 'sdd.from', file: 'src/a.spec.md', line: expect.any(Number) },
				],
			}),
		])
		expect(r.warnings[0]?.message).toContain('gone soon')
		put('src/a.spec.md', spec('', stmt('E1')))
		const done = checkProject(root)
		expect(done.valid).toBe(true)
		expect(done.warnings).toEqual([expect.objectContaining({ kind: 'file', citers: [] })])
		expect(done.warnings[0]?.message).toContain('ready for the second removal')
		// a part outside the marked file leaves its warning out
		expect(checkProject(root, { parts: ['src/a.spec.md'] }).warnings).toEqual([])
	})
	it('E18: a project or feature spec and a code spec are checked alike (spec-integrity#R332)', () => {
		put('.agents/spec/README.md', spec('', stmt('R1'), stmt('R2', 'sdd.from: R9')))
		put('src/a.spec.md', spec(IMP, stmt('E1', 'sdd.from: spec#R8')))
		const r = checkProject(root)
		expect(r.valid).toBe(false)
		expect(r.failures.map((f) => [f.file, f.kind])).toEqual([
			['.agents/spec/README.md', 'invalid-reference'],
			['src/a.spec.md', 'invalid-reference'],
		])
	})
	it('E19: the files are judged as they stand after a hand edit, whatever the registry holds, and no registry is written (spec-integrity#R334)', () => {
		const made = updatedRegistry(root, { history: () => [] }) as Registry
		put(REGISTRY_FILE, serializeRegistry(made))
		expect(checkProject(root)).toMatchObject({ valid: true, differences: [] })
		const held = readFileSync(join(root, REGISTRY_FILE), 'utf8')
		put('src/a.spec.md', spec(IMP, stmt('E1', 'sdd.from: spec#R9')))
		const bad = checkProject(root)
		expect(bad.valid).toBe(false)
		expect(bad.failures).toEqual([expect.objectContaining({ file: 'src/a.spec.md', kind: 'invalid-reference' })])
		put('src/a.spec.md', spec(IMP, stmt('E1', 'sdd.from: spec#R2')))
		expect(checkProject(root).valid).toBe(true)
		expect(readFileSync(join(root, REGISTRY_FILE), 'utf8')).toBe(held)
	})
	it('E20: a hand edit that left an invalid reference is reported, and the update command repairs it (spec-integrity#R335)', () => {
		put('src/a.spec.md', spec(IMP, stmt('E1', 'sdd.from: spec#R1, spec#R9')))
		const bad = checkProject(root)
		expect(bad.failures).toEqual([expect.objectContaining({ kind: 'invalid-reference', line: expect.any(Number) })])
		const fixed = updateStatement(
			root,
			{ statement: 'src/a.spec.md#E1', cwd: root, removeFrom: ['spec#R9'] },
			{ history: () => [] },
		)
		expect(fixed).toMatchObject({ updated: true })
		expect(checkProject(root)).toMatchObject({ valid: true, failures: [] })
	})
	it('E21: each command of the spec set gives the same output and exit code through `cyber-sdd spec <command>` as through rules.mjs (spec-integrity#R342)', () => {
		const pkg = join(import.meta.dirname, '../..')
		const script = join(pkg, 'skills/spec-controller/scripts/rules.mjs')
		const cli = join(pkg, 'dist/cli.js')
		const twin = mkdtempSync(join(tmpdir(), 'project-twin-'))
		try {
			const ROOT = '<root>'
			const same = (...args: string[]) => {
				rmSync(twin, { recursive: true, force: true })
				cpSync(root, twin, { recursive: true })
				const through = (entry: string[], dir: string) => {
					const r = spawnSync(process.execPath, [...entry, ...args.map((a) => (a === ROOT ? dir : a))], {
						cwd: dir,
						encoding: 'utf8',
					})
					return { status: r.status, stdout: r.stdout.replaceAll(dir, '<root>'), stderr: r.stderr }
				}
				const viaScript = through([script], root)
				const viaCli = through([cli, 'spec'], twin)
				expect(viaCli.status).toBe(viaScript.status)
				expect(viaCli.stdout).toBe(viaScript.stdout)
				expect(viaCli.stderr).toBe(viaScript.stderr)
				return viaScript
			}
			expect(same('check-spec', ROOT).status).toBe(0)
			const decided = ['--add-decided-by', 'Council 2026-01-01']
			expect(same('update', 'src/a.spec.md#E1', '--text', 'a changed text.', ...decided).status).toBe(0)
			expect(
				same(
					'create',
					'.agents/spec/README.md',
					'--section',
					'T',
					'--prefix',
					'R',
					'--state',
					'decided',
					'--text',
					'a new one.',
					'--decided-by',
					'Council 2026-01-01',
					'--root',
					ROOT,
				).stdout,
			).toContain('"R3"')
			expect(same('read', 'src/a.spec.md#E99').status).toBe(1)
			const usage = same('update')
			expect(usage.status).toBe(2)
			expect(usage.stdout).toBe('')
			expect(same('nope').status).toBe(2)
		} finally {
			rmSync(twin, { recursive: true, force: true })
		}
	}, 30_000)
	it('E22: `rules.mjs check-spec` reads only the keyed forms, so each form before them is a failure, and takes no flag for another reading (spec-integrity#R341, spec-integrity#R502)', () => {
		put(
			'src/old.spec.md',
			spec(
				'implements:\n  - ../.agents/spec/README.md\n',
				stmt('E1', 'sdd.from: parent R1, cyber-sdd#289 Q1, src/a.spec.md'),
				stmt('E2', 'sdd.from: R1 to R2'),
			),
		)
		const script = join(import.meta.dirname, '../../skills/spec-controller/scripts/rules.mjs')
		const run = (...args: string[]) => spawnSync('node', [script, 'check-spec', ...args, root], { encoding: 'utf8' })
		expect(checkProject(root).failures.map((f) => f.file)).toEqual(Array(5).fill('src/old.spec.md'))
		const r = run()
		expect(r.status).toBe(1)
		expect(JSON.parse(r.stdout).failures).toHaveLength(5)
		expect(run('--no-legacy').status).toBe(2)
	})
	describe('a file still in an old form fails the check, and the failure says what to write (project-spec#R283, project-spec#R299)', () => {
		const failed = (path: string, text: string) => {
			put(path, text)
			const r = checkProject(root)
			expect(r.valid).toBe(false)
			return r.failures.filter((f) => f.file === path)
		}
		const code = (...lines: string[]) => `---\nmetadata:\n  ail: "1.0"\n---\n\n# A\n\n${lines.join('\n')}\n`
		it('E32: the old records at the top of the front matter', () => {
			for (const record of ['implements', 'imports', 'sources']) {
				const f = failed('src/old.spec.md', spec(`${record}:\n  x: ./a.ts\n`, stmt('E1')))
				expect(f.map((x) => x.kind)).toEqual(['record'])
				expect(f[0]?.message).toContain(`on the line \`${record}:\``)
				expect(f[0]?.message).toContain(`ail.${record === 'implements' ? 'implements' : 'imports'}.x: ./a.ts`)
			}
		})
		it('E32: sources in parentheses after the state', () => {
			for (const line of ['- **E1** (derived, from a.ts) text.', '- E1 (derived, from a.ts) text.']) {
				const f = failed('src/old.spec.md', code(line, '  <!-- ail -->'))
				expect(f.map((x) => x.kind)).toEqual(['unreadable'])
				expect(f[0]?.message).toContain('sources after its state')
				expect(f[0]?.message).toContain(`on the line \`${line}\``)
				expect(f[0]?.message).toContain('write the line as `- **E1** (derived) text.`')
				expect(f[0]?.message).toContain('`<!-- ail sdd.from: a.ts -->`')
			}
		})
		it('E32: an annotation with an id', () => {
			for (const ann of ['id: E1', 'id: E1; sdd.why: x', 'sdd.why: x; id: E1']) {
				const f = failed('src/old.spec.md', code('- **E1** (assumed) text.', `  <!-- ail ${ann} -->`))
				expect(f.map((x) => x.kind)).toEqual(['unreadable'])
				expect(f[0]?.message).toContain(`on the line \`<!-- ail ${ann} -->\``)
				expect(f[0]?.message).toContain(
					ann === 'id: E1' ? 'write it as `<!-- ail -->`' : 'write it as `<!-- ail sdd.why: x -->`',
				)
			}
		})
		it('E32: an ID that is not in bold, of a statement, an extension, or a use-case heading', () => {
			for (const lines of [
				['- E1 (assumed) text.', '  <!-- ail -->'],
				['- **E1** (assumed) text.', '  <!-- ail -->', '  - UC1.1 (assumed) text.', '    <!-- ail -->'],
			]) {
				const f = failed('src/old.spec.md', code(...lines))
				const all = f.map((x) => x.message).join('\n')
				expect(all).toContain('its ID not in bold')
				expect(all).toContain('(assumed) text.`, with `<!-- ail -->` as the annotation')
			}
			// a use-case heading that holds its state is refused with where the state goes
			const heading = failed('src/old.spec.md', code('### UC1 (assumed) — Keep a note (A1)', '<!-- ail -->'))
			const said = heading.filter((x) => x.kind === 'unreadable').map((x) => x.message)
			expect(said.join('\n')).toContain('move `(assumed)` out of the heading to its own line under it')
			expect(said.join('\n')).toContain('and write the ID in bold')
		})
		it('E32: a plain use-case heading, in a code spec and in a project or feature spec', () => {
			const lines = ['## Use cases', '', '### UC1 — Keep a note (A1)', '', '- **Trigger:** x.']
			for (const path of ['src/old.spec.md', '.agents/spec/kid/README.md']) {
				const f = failed(path, code(...lines))
				expect(f.map((x) => x.kind)).toEqual(['use-case-form'])
				expect(f[0]?.message).toContain('write it as `### **UC1** — Keep a note (A1)`')
				rmSync(join(root, path))
			}
			// the group heading of the criteria of a use case is no use case
			put(
				'.agents/spec/kid/README.md',
				code('## Criteria', '', '### UC1', '', '- **R1** (assumed) x.', '  <!-- ail -->'),
			)
			expect(checkProject(root).failures).toEqual([])
		})
	})
	it('E23: a `tests:` entry that names no file or leaves the project is a failure with its file and line', () => {
		put('src/a.test.ts', '')
		put('src/a.spec.md', `---\ntests:\n  - a.test.ts\nmetadata:\n  ail: "1.0"\n---\n\n# A\n\n${stmt('E1')}`)
		expect(checkProject(root).failures).toEqual([])
		put(
			'src/a.spec.md',
			`---\ntests:\n  - nope.test.ts\n  - ../../out.test.ts\nmetadata:\n  ail: "1.0"\n---\n\n# A\n\n${stmt('E1')}`,
		)
		const r = checkProject(root)
		expect(r.valid).toBe(false)
		expect(r.failures.map((f) => [f.file, f.line, f.kind])).toEqual([
			['src/a.spec.md', 3, 'record'],
			['src/a.spec.md', 4, 'record'],
		])
		expect(r.failures[1]?.message).toContain('leaves the project')
	})
	it('E24: a realization heading or Untraced item for an ID the project or feature spec does not hold is a failure, and declares nothing', () => {
		put('.agents/spec/realization.md', spec('', '## R1\n', '## R9\n', '## Untraced\n\n- R2\n- R8\n'))
		const r = checkProject(root)
		expect(r.failures.map((f) => [f.file, f.line, f.kind])).toEqual([
			['.agents/spec/realization.md', 10, 'invalid-reference'],
			['.agents/spec/realization.md', 15, 'invalid-reference'],
		])
		// The heading declares no R9 for an item elsewhere to resolve to.
		put('.agents/spec/realization.md', spec('', `## R9\n\n${stmt('R9.1', 'sdd.from: R9')}`))
		expect(
			checkProject(root)
				.failures.map((f) => f.message)
				.join(),
		).toContain('R9 is no statement of .agents/spec/README.md')
	})
	it('E24: only a heading or Untraced item the realization parser reads as a key is one', () => {
		put(
			'.agents/spec/realization.md',
			spec(
				'',
				'## S3 storage\n',
				'## S3\n',
				'## R9 and more\n',
				'## R8\n',
				'## Untraced\n\n- R7\n- R6 to R9\n- **R5**: x\n',
			),
		)
		const unknown = checkProject(root).failures.filter((f) => f.kind === 'invalid-reference')
		expect(unknown.map((f) => /"([^"]+)"/.exec(f.message)?.[1])).toEqual(['R8', 'R7'])
	})
	it('E25: a verdict row whose first cell names no statement of the spec beside it is a failure with its file and line', () => {
		const table = (...ids: string[]) =>
			`# Verdicts\n\n| Criterion | Verdict |\n| --- | --- |\n${ids.map((i) => `| ${i} | holds |`).join('\n')}\n\n## Readiness\n\n| Spec | Judge |\n| --- | --- |\n| README.md | x |\n`
		put('.agents/spec/verdicts.md', table('R1', 'R9'))
		put('src/a.verdicts.md', table('E1', 'R1', 'spec#R2', 'spec#R7', 'src/a.spec.md'))
		const r = checkProject(root)
		expect(r.failures.map((f) => [f.file, f.line])).toEqual([
			['.agents/spec/verdicts.md', 6],
			['src/a.verdicts.md', 6],
		])
		expect(checkProject(root, { parts: ['src'] }).failures).toHaveLength(1)
	})
	it('E26: the check says which reference kinds it covered', () => {
		expect(checkProject(root).covered).toEqual(
			expect.arrayContaining([
				'sdd.from items',
				'sdd.serves items',
				'sdd.decided-by items',
				'implements entries',
				'imports entries',
				'tests entries',
				'realization keys',
				'realization edge annotations',
				'verdicts.md rows',
			]),
		)
		expect(checkProject(root).covered.find((k) => k.startsWith('test names'))).toContain('is not scanned')
	})
	it('E27: two labels that differ only in padding are a duplicate, in a spec file and in a file a reference names', () => {
		put('.agents/spec/README.md', spec('', stmt('R1'), stmt('R01')))
		put('src/a.spec.md', spec('', stmt('E1')))
		expect(checkProject(root).failures.map((f) => [f.file, f.kind, f.line])).toEqual([
			['.agents/spec/README.md', 'duplicate-id', 8],
			['.agents/spec/README.md', 'duplicate-id', 11],
		])
		put('.agents/spec/README.md', spec('', stmt('R1')))
		// An item no reference cites, declared twice in a referenced file, is reported with each place.
		put('doc/e.md', '<!-- ail 1.0 -->\n\n# E\n\n- **E07** a\n- **E2** b\n- **E2** c\n')
		put('src/a.spec.md', spec('  ail.imports.doc: ../doc/e.md\n', stmt('E1', 'sdd.from: doc#E07')))
		expect(checkProject(root).failures.map((f) => [f.file, f.kind, f.line])).toEqual([
			['doc/e.md', 'duplicate-id', 6],
			['doc/e.md', 'duplicate-id', 7],
		])
		// A reference to a label written both ways does not resolve.
		put('doc/e.md', '<!-- ail 1.0 -->\n\n# E\n\n- **E07** a\n- **E7** b\n')
		const r = checkProject(root)
		expect(r.failures.map((f) => f.kind).sort()).toEqual(['duplicate-id', 'duplicate-id', 'invalid-reference'])
		expect(r.failures.find((f) => f.kind === 'invalid-reference')?.message).toContain('2 times')
	})
	it("E28: a marked statement's warning counts the citers a removal counts: test names in, its own realization section out", () => {
		put('.agents/spec/README.md', spec('', stmt('R1'), stmt('R2', 'sdd.removing: gone')))
		put('.agents/spec/realization.md', spec('', `## R2\n\n${stmt('R2.1', 'sdd.from: R2')}`))
		put('src/a.spec.md', spec(IMP, stmt('E1', 'sdd.from: spec#R1')))
		expect(checkProject(root).warnings[0]?.citers).toEqual([])
		put(
			'src/a.spec.md',
			`---\ntests:\n  - a.test.ts\nmetadata:\n  ail: "1.0"\n---\n\n# A\n\n${stmt('E1', 'sdd.removing: gone')}`,
		)
		put('src/a.test.ts', `it('E1: a thing', () => {})\n`)
		const w = checkProject(root).warnings.find((x) => x.id === 'E1')
		expect(w?.citers).toEqual([{ kind: 'test-name', file: 'src/a.test.ts', line: 1 }])
		expect(w?.message).toContain('still cites')
	})
})

describe('the records of a realization (spec-integrity#R515)', () => {
	it("E29: the check holds a realization's records to what a spec file's records are held to", () => {
		const put2 = (records: string) => put('.agents/spec/realization.md', spec(records, '## R1\n'))
		put2('  ail.implements.spec: ./README.md\n')
		expect(checkProject(root).failures).toEqual([])
		put2(
			'  ail.implements.Bad: ./README.md\n  ail.imports.gone: ./nope.md\n  ail.imports.a: ./README.md\n  ail.imports.b: ./README.md\n',
		)
		const r = checkProject(root)
		expect(r.valid).toBe(false)
		expect(r.failures.map((f) => [f.file, f.kind])).toEqual(
			[1, 2, 3].map(() => ['.agents/spec/realization.md', 'record']),
		)
		const messages = r.failures.map((f) => f.message).join('\n')
		expect(messages).toContain('breaks the key rule')
		expect(messages).toContain('declared once')
		expect(messages).toContain('./nope.md is no file')
	})
})

describe('the test names the check reads (spec-integrity#R333, spec-integrity#R375, spec-integrity#R387)', () => {
	const code = `---\ntests:\n  - a.test.ts\nmetadata:\n  ail: "1.0"\n${IMP}---\n\n# A\n\n${stmt('E1')}`
	const titles = (...names: string[]) => put('src/a.test.ts', names.map((n) => `it('${n}', () => {})\n`).join(''))
	const found = () => checkProject(root).failures.map((f) => [f.file, f.line, /"([^"]+)"/.exec(f.message)?.[1]])

	it('E30: an ID in a test name resolves against the code spec that lists the file, or is a failure with its file and line', () => {
		put('src/a.spec.md', code)
		// The spec's own ID, a keyed one, one in brackets, a range, which is not read, and a longer word.
		titles(
			'E1: a thing (spec#R2)',
			'spec#R1 and E1..E9, aR9, R9x, R1-R5',
			'an issue o/r#12 and repo#7',
			'spec#{R1, R2} in a group',
		)
		expect(checkProject(root)).toMatchObject({ valid: true, failures: [] })
		// A bare word shaped like an ID, with a prefix no statement of a code spec takes, is no citation.
		titles('E1: uploads to S3 as H264', 'an EC2 host over IPV4 with a SHA256 sum', 'R1 alone (Q226)')
		expect(checkProject(root)).toMatchObject({ valid: true, failures: [] })
		// The spec's own prefixes naming nothing, an undeclared key, which is a word, and an ID the file does not hold.
		titles('E1: ok', 'E77 alone', 'parent#R1 (UC9)', 'spec#R9', 'spec#{R2, R8}')
		expect(checkProject(root).valid).toBe(false)
		expect(found()).toEqual([
			['src/a.test.ts', 2, 'E77'],
			['src/a.test.ts', 3, 'UC9'],
			['src/a.test.ts', 4, 'spec#R9'],
			['src/a.test.ts', 5, 'spec#R8'],
		])
		expect(checkProject(root).failures[0]?.kind).toBe('invalid-reference')
		// A title written inside a string or a comment of the file names no test of it.
		put(
			'src/a.test.ts',
			`// it('R7 in a comment')\n/* test('R7') */\nput("it('R7 a fixture', f)")\nput(\`\\n\${x} it('R7')\`)\nconst q = /["'\`]/g\nif (a / 2 > 1) it('E1: read', () => {})\nit('spec#R9', () => {})\n`,
		)
		expect(found()).toEqual([['src/a.test.ts', 7, 'spec#R9']])
		// Named parts hold the check to their code specs.
		expect(checkProject(root, { parts: ['.agents/spec'] }).failures).toEqual([])
		// A file no code spec lists is not scanned.
		put('src/a.spec.md', code.replace('tests:\n  - a.test.ts\n', ''))
		expect(checkProject(root).failures).toEqual([])
	})
})

describe('the repository’s verify script (spec-integrity#UC23)', () => {
	it('E31: verify runs check:spec-integrity, which runs check-spec and fails when it fails (spec-integrity#R362)', () => {
		const scripts = (path: string) =>
			(JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8')) as { scripts: Record<string, string> }).scripts
		expect(scripts('../../../../package.json').verify).toMatch(
			/(^|&& )pnpm --filter cyber-sdd check:spec-integrity( &&|$)/,
		)
		expect(scripts('../../package.json')['check:spec-integrity']).toMatch(
			/^node skills\/code-controller\/scripts\/rules\.mjs check-spec && /,
		)
	})
})

describe('the test names and verdict rows the check judges (spec-integrity#R387, spec-integrity#R450)', () => {
	const code = (items: string, records = IMP) =>
		`---\ntests:\n  - a.test.ts\nmetadata:\n  ail: "1.0"\n${records}---\n\n# A\n\n${items}`
	const titles = (...names: string[]) => put('src/a.test.ts', names.map((n) => `it('${n}', () => {})\n`).join(''))
	const found = (parts?: string[]) =>
		checkProject(root, parts ? { parts } : {}).failures.map((f) => [f.line, /"([^"]+)"/.exec(f.message)?.[1]])

	it('E30: a bare ID is read where it opens the name or stands in brackets, and a keyed one only with a key the spec declares', () => {
		put('src/a.spec.md', code(stmt('E1')))
		titles(
			'E1: gives E404 for a missing package',
			'E1: page#A1 anchor, mistyped#E9',
			'an E9 (see E8) or [E7 too]',
			'name: E9, E8',
		)
		expect(found()).toEqual([])
		titles('E9, E1: x', 'E1, spec#R1, E8 x', 'x (E7)', 'x [E1, UC6]', 'x (spec#{R1, R2}, E5)', ' E4 is given')
		expect(found()).toEqual([
			[1, 'E9'],
			[2, 'E8'],
			[3, 'E7'],
			[4, 'UC6'],
			[5, 'E5'],
			[6, 'E4'],
		])
	})
	it('E30: in a file two code specs list, an ID is reported once, and only when no listing spec resolves it', () => {
		put('src/a.spec.md', code(stmt('E1')))
		put('src/b.spec.md', code(stmt('E2'), '  ail.imports.other: ../.agents/spec/README.md\n'))
		titles('E1: one', 'E2: two', 'other#R1 and spec#R2')
		expect(found()).toEqual([])
		expect(found(['src/a.spec.md'])).toEqual([])
		titles('E3: neither', 'other#R9 too')
		expect(found()).toEqual([
			[1, 'E3'],
			[2, 'other#R9'],
		])
		expect(found(['src/a.spec.md'])).toEqual(found())
		expect(found(['.agents/spec'])).toEqual([])
	})
	it('E25: a keyed cell of a verdict row is not judged, and a separator of fewer than three dashes heads a table', () => {
		put('src/a.spec.md', code(stmt('E1')))
		titles('E1: one')
		put('src/a.verdicts.md', '| Criterion | Verdict |\n| --- | --- |\n| spec#R9 | holds |\n| nokey#E1 | holds |\n')
		expect(checkProject(root).failures).toEqual([])
		for (const separator of ['| -- | -- |', '|:-:|-|']) {
			put('src/a.verdicts.md', `| Criterion | Verdict |\n${separator}\n| E9 | holds |\n`)
			expect(found()).toEqual([[3, 'E9']])
		}
	})
})
