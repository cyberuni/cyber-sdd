import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { takes, USAGE } from './arguments.js'
import { commands, type Subcommand } from './rules.js'

let root: string
const SPEC = '.agents/spec/README.md'
const CODE = 'src/a.spec.md'
const put = (path: string, text: string) => {
	mkdirSync(dirname(join(root, path)), { recursive: true })
	writeFileSync(join(root, path), text)
}
/** Every file of the project with its text. */
const files = () =>
	Object.fromEntries(
		readdirSync(root, { recursive: true, withFileTypes: true })
			.filter((f) => f.isFile())
			.map((f) => join(f.parentPath, f.name))
			.map((f) => [f, readFileSync(f, 'utf8')]),
	)
const run = (...args: string[]) => {
	const script = resolve(import.meta.dirname, '../../skills/spec-controller/scripts/rules.mjs')
	const r = spawnSync(process.execPath, [script, ...args], { cwd: root, encoding: 'utf8' })
	return { code: r.status, out: r.stdout, err: r.stderr }
}
/** Asserts a usage error that changed no file, and returns what it says. */
const refused = (...args: string[]): string => {
	const before = files()
	const r = run(...args)
	expect(r.code).toBe(2)
	expect(r.out).toBe('')
	expect(files()).toEqual(before)
	return r.err
}
const message = (cmd: Subcommand, ...args: string[]): string => {
	try {
		takes(cmd, args)
		return ''
	} catch (e) {
		return (e as Error).message
	}
}

beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'arguments-'))
	put('package.json', '{}\n')
	put(
		SPEC,
		'---\nmetadata:\n  ail: "0.1"\n---\n\n# T\n\n## Requirements\n\n- **R1** (decided) one.\n  <!-- ail -->\n- **R2** (decided) two.\n  <!-- ail -->\n',
	)
	put(
		CODE,
		'---\nmetadata:\n  ail: "0.1"\n---\n\n# T\n\n## Use cases\n\n### **UC1** — Keep a note (A1)\n<!-- ail -->\n\n(decided)\n\n- Success (decided) kept.\n  <!-- ail -->\n',
	)
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

describe('the arguments of rules.mjs', { timeout: 30_000 }, () => {
	it('E1: a flag a command does not take is refused by its name, and nothing is written', () => {
		expect(refused('update', `${SPEC}#R1`, '--text', 'new.', '--reason', 'why')).toContain('update takes no --reason')
		expect(refused('remove', `${SPEC}#R2`, '--successor', 'none', '--evidence', 'x')).toContain(
			'remove takes no --evidence',
		)
		expect(refused('update', `${SPEC}#R1`, '--text=new.')).toContain('update takes no --text=new.')
		// the flags a form takes are its own, not those of another form of the command
		expect(message('entry', 'remove', 'a.spec.md', 'key', '--key', 'x')).toContain('entry takes no --key')
		expect(message('entry', 'add', 'a.spec.md', 'imports', './b', '--key', 'x')).toBe('')
		expect(message('record', 'thin', '--verdict', 'holds')).toContain('record takes no --verdict')
	})
	it('E1: every flag a command takes is let through, and --reason is one that remove takes', () => {
		expect(message('remove', 'R1', '--successor', 'R2', '--reason', 'why', '--record', 'p')).toBe('')
		const decided = ['--decided-by', 'Council 2026-01-01']
		expect(run('remove', `${SPEC}#R1`, '--successor', 'R2', '--reason', 'why', ...decided).code).toBe(0)
		// a value that begins like a flag is a value
		expect(message('update', 'R1', '--text', '--reason')).toBe('')
	})
	it('E1: a flag that takes a value is told from one that does not, in every form of every command', () => {
		const bare = 'thin marks compared ready none remove keep dry-run labels summary apply user end-tdd remove-why'
		for (const [cmd, lines] of Object.entries(USAGE))
			for (const line of lines) {
				const second = line.split(' ')[1] ?? ''
				const form = /^[a-z]+$/.test(second) ? [second] : []
				for (const [, flag] of line.matchAll(/--([a-z][a-z-]*)/g)) {
					const said = message(cmd as Subcommand, ...form, `--${flag}`, '--zzz')
					expect(`${cmd} ${flag}: ${said !== ''}`).toBe(`${cmd} ${flag}: ${bare.split(' ').includes(flag as string)}`)
				}
			}
	})
	it('E2: a word a command does not take is refused by its name, and nothing is written', () => {
		expect(refused('update', `${SPEC}#R1`, 'extra', '--text', 'new.')).toContain('update takes no "extra"')
		expect(refused('remove', `${SPEC}#R2`, 'R1', '--successor', 'none')).toContain('remove takes no "R1"')
		expect(refused('deprecate', SPEC, 'extra')).toContain('deprecate takes no "extra"')
		expect(message('config', 'set', 'flakyReruns', '3', '4')).toContain('config takes no "4"')
	})
	it('E3: a field of the use case named, given as a word of its own, is answered with its address', () => {
		expect(refused('update', `${CODE}#UC1`, 'Success', '--text', 'done.')).toContain(`"${CODE}#UC1 Success"`)
		expect(message('update', `${CODE}#UC1`, 'entry', 'node', '--text', 'x')).toContain(`"${CODE}#UC1 Entry node"`)
		const decided = ['--add-decided-by', 'Council 2026-01-01']
		expect(run('update', `${CODE}#UC1 Success`, '--text', 'done.', ...decided).code).toBe(0)
		expect(message('update', `${SPEC}#R1`, 'Success')).toContain('update takes no "Success"')
	})
	it('E4: a usage error prints what the command takes, a field address quoted as the shell needs it', () => {
		expect(refused('update')).toContain('"<path>#<UC ID> <Field>"')
		expect(Object.keys(USAGE).sort()).toEqual(Object.keys(commands).sort())
	})
})

describe('rules.mjs --help (arguments.spec.md)', () => {
	const listed = (skill: string, ...args: string[]) => {
		const script = resolve(import.meta.dirname, `../../skills/${skill}/scripts/rules.mjs`)
		const r = spawnSync(process.execPath, [script, ...args], { cwd: root, encoding: 'utf8' })
		expect(r.status).toBe(0)
		return JSON.parse(r.stdout).commands as { command: string; usage: string[] }[]
	}
	it('E5: --help and no command list the commands with their usage, check first', { timeout: 30_000 }, () => {
		for (const args of [['--help'], []]) {
			const commands = listed('spec-controller', ...args)
			expect(commands[0]?.command).toBe('check')
			expect(commands[0]?.usage[0]).toMatch(/^rules\.mjs check /)
		}
		const code = listed('code-controller', '--help').map((c) => c.command)
		expect(code[0]).toBe('check')
		expect(code).toContain('roll-up')
		expect(code).not.toContain('ready')
		expect(listed('implement-workflow', '--help').map((c) => c.command)).not.toContain('check')
	})
})
