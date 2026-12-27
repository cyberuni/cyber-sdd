import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { findCallShapes } from './call-shape.js'

// Temp dirs made by these tests; removed once the file's tests are done.
const tempDirs: string[] = []
const makeTemp = (prefix: string): string => {
	const dir = mkdtempSync(join(tmpdir(), prefix))
	tempDirs.push(dir)
	return dir
}
afterAll(() => {
	for (const dir of tempDirs) rmSync(dir, { recursive: true, force: true })
})

// The repository's check runs from its source, as package.json's script does.
const script = resolve(import.meta.dirname, 'check-call-shape.ts')
const tsx = createRequire(import.meta.url).resolve('tsx/cli')
const pkg = resolve(import.meta.dirname, '../..')
const flags = (line: string, file = 'skills/x/SKILL.md') => findCallShapes(line, file).length > 0

function project(files: Record<string, string>): string {
	const cwd = makeTemp('call-shape-')
	for (const [path, text] of Object.entries(files)) {
		mkdirSync(dirname(join(cwd, path)), { recursive: true })
		writeFileSync(join(cwd, path), text)
	}
	return cwd
}

const run = (cwd: string, ...args: string[]) => {
	const r = spawnSync(process.execPath, [tsx, script, ...args], { cwd, encoding: 'utf8' })
	return { code: r.status, out: r.stdout.trim() }
}

describe('a line', () => {
	it('E1: the possessive of implement, then a call shape, is flagged', () => {
		expect(flags("Send the references to `implement`'s Write.")).toBe(true)
		expect(flags("call implement's Reconcile on the change")).toBe(true)
		expect(flags('Load `cyber-sdd:implement-workflow`’s Ask first.')).toBe(true)
	})
	it('E2: a call text that starts with a shape and a colon, sent to implement, is flagged', () => {
		expect(flags('Send `Write: feature-a#R1` to `implement`.')).toBe(true)
		expect(flags('Send `Ask: the intent` to cyber-sdd:implement-workflow.')).toBe(true)
	})
	it('E3: a verb of calling, implement, then a call shape, is flagged', () => {
		expect(flags('Send `implement` a Write with the references.')).toBe(true)
		expect(flags('It calls implement with a Reconcile.')).toBe(true)
	})
	it('E4: a call shape, then to or on implement, is flagged', () => {
		expect(flags('Route a Write to `implement`.')).toBe(true)
		expect(flags('Run Reconcile on implement after the edit.')).toBe(true)
	})
	it('E5: the shape in lowercase is prose and not flagged', () => {
		expect(flags("this is not a write of `implement`'s inputs")).toBe(false)
		expect(flags('the workflow does not write its inputs; ask implement nothing')).toBe(false)
	})
	it('E6: a call shape addressed to spec or code is not flagged', () => {
		expect(flags("Send the references to `code`'s Write, then Reconcile on `spec`.")).toBe(false)
		expect(flags('The entry point loads `implement` by name after `spec`’s Write.')).toBe(false)
	})
	it('E7: inside a retired statement, or a line holding was:, is not flagged', () => {
		const retired =
			"- **R9** (retired) the workflow sent\n  `implement`'s Write the references.\n  <!-- ail sdd.serves: Q1; sdd.why: gone -->\n"
		expect(findCallShapes(retired, 'a.md')).toEqual([])
		expect(flags("- **E3** (derived; was: route the change to `implement`'s Write)")).toBe(false)
	})
	it('E8: the statement that settles the check, project-spec#R223, is exempt by its ID, and no other', () => {
		const r223 =
			"- **R223** (decided) A check flags `implement` used with a controller's call\n  shape, such as `implement`'s Write.\n  <!-- ail -->\n"
		expect(findCallShapes(r223, 'packages/cyber-sdd/.agents/spec/README.md')).toEqual([])
		expect(findCallShapes(r223, 'packages/cyber-sdd/.agents/spec/implement/README.md')).toHaveLength(1)
		expect(findCallShapes(r223.replace('R223', 'R224'), 'packages/cyber-sdd/.agents/spec/README.md')).toHaveLength(1)
	})
})

describe('a bold statement', () => {
	it('E8: the exempt statement is exempt in its bold-label form too, and no other', () => {
		const r223 =
			"- **R223** (decided) A check flags `implement` used with a controller's call\n  shape, such as `implement`'s Write.\n  <!-- ail sdd.from: R1 -->\n"
		expect(findCallShapes(r223, 'packages/cyber-sdd/.agents/spec/README.md')).toEqual([])
		expect(findCallShapes(r223, 'packages/cyber-sdd/.agents/spec/implement/README.md')).toHaveLength(1)
		expect(findCallShapes(r223.replace('R223', 'R224'), 'packages/cyber-sdd/.agents/spec/README.md')).toHaveLength(1)
	})
})

describe("the script's run", () => {
	it("E9: with no finding, it says so and exits 0, and the package's own skills and specs pass", () => {
		const clean = run(project({ 'skills/a/SKILL.md': "Send `code`'s Write.\n" }))
		expect(clean.code).toBe(0)
		expect(clean.out).toContain('no workflow `implement` called')
		expect(run(pkg).code).toBe(0)
	})
	it('E10: it lists each finding as file, line, and text, or as JSON, and exits 1', () => {
		const cwd = project({ 'skills/a/SKILL.md': "# A\n\nSend `implement`'s Write.\n" })
		const lines = run(cwd)
		expect(lines.code).toBe(1)
		expect(lines.out).toBe("skills/a/SKILL.md:3: Send `implement`'s Write.")
		const json = run(cwd, '--json')
		expect(JSON.parse(json.out)).toEqual([{ file: 'skills/a/SKILL.md', line: 3, text: "Send `implement`'s Write." }])
	})
	it('E11: with no folder given, it reads skills, .agents/spec, and src, and leaves out fixtures, records, and CHANGELOG.md', () => {
		const bad = "Send `implement`'s Write.\n"
		const cwd = project({
			'skills/a/evals/files/case/README.md': bad,
			'skills/a/evals/accepted/r.md': bad,
			'CHANGELOG.md': bad,
			'skills/a/CHANGELOG.md': bad,
			'docs/a.md': bad,
			'.agents/spec/a/README.md': bad,
			'src/p/p.spec.md': bad,
		})
		const r = run(cwd)
		expect(r.out.split('\n').map((l) => l.split(':')[0])).toEqual(['.agents/spec/a/README.md', 'src/p/p.spec.md'])
		expect(run(cwd, 'docs').out).toContain('docs/a.md:1:')
	})
})

// implement-workflow.spec.md, Routing a controller's return: a call returns as a tool's result, so it cannot end the turn.
it.each(['spec-controller', 'code-controller'])('%s runs on a subagent of its own, waited for', (name) => {
	const front = readFileSync(join(pkg, 'skills', name, 'SKILL.md'), 'utf8').split('\n---')[0]
	expect(front).toMatch(/^context: fork$/m)
	expect(front).toMatch(/^background: false$/m)
})
