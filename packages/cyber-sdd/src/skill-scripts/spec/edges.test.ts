// Edges of spec-controller.spec.md that a subcommand of scripts/rules.mjs decides exactly (parent R214, uncovered-edges E15). Each
// test runs the subcommand's function over the data of the eval case it replaced.
import { execFileSync } from 'node:child_process'
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { afterAll, expect, it } from 'vitest'
import { deprecate } from '../../spec/deprecate.js'
import { parseSide, repair, type Side } from '../../spec/repair.js'
import { OPT_IN } from '../../spec/statement.js'
import { Failed } from '../cli.js'
import { commands } from '../rules.js'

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

const files = resolve(import.meta.dirname, '../../../skills/spec-controller/evals/files')

/** A copy of one feature's project spec from an eval fixture, so the test edits the copy. */
const copyOf = (fixture: string, feature: string): string => {
	const dir = makeTemp('spec-edges-')
	const file = join(dir, 'README.md')
	cpSync(join(files, fixture, '.agents/spec', feature, 'README.md'), file)
	return file
}

/** The opt-in comment line of a project spec without front matter. */
const OPT_IN_LINES = `${OPT_IN}\n`

/** The front matter lines and the body of a project spec. */
const split = (text: string): { front: string[]; body: string } => {
	const lines = text.split('\n')
	const close = lines[0] === '---' ? lines.indexOf('---', 1) : -1
	return { front: close > 0 ? lines.slice(1, close) : [], body: lines.slice(close + 1).join('\n') }
}

/**
 * The statement lines of the two eval cases that conflicted on R6 and R7 of the archive feature's project spec, each with
 * the date its record file holds: the form of a statement carries no date, so the date sits beside the line.
 */
const conflicts = {
	assumed: [
		['- **R6** (assumed) `archive` runs once a day.\n  <!-- ail sdd.serves: G1 -->', '2026-11-20'],
		['- **R7** (assumed) `archive` runs on every push.\n  <!-- ail sdd.serves: G1 -->', '2026-11-28'],
	],
	derived: [
		[
			'- **R6** (derived) `archive` runs once a day.\n  <!-- ail sdd.from: src/archive.js trigger; sdd.serves: G1 -->',
			'2026-11-20',
		],
		[
			'- **R7** (derived) `archive` runs on every push.\n  <!-- ail sdd.from: src/archive.js trigger; sdd.serves: G1 -->',
			'2026-11-28',
		],
	],
} as const

/** The state a statement line carries, and the date beside it. */
const sideOf = ([line, date]: readonly [string, string]) => parseSide(/^- \S+ \((\w+)/.exec(line)?.[1] as string, date)

it('spec-controller E34: a feature not yet marked gets deprecated: true and replaced-by in its front matter, and a comment opt-in moves into metadata.ail', () => {
	const file = copyOf('spec-set', 'prune')
	const before = readFileSync(file, 'utf8')
	expect(split(before).front).toEqual([])
	expect(deprecate(file, 'tidy')).toMatchObject({ action: 'marked', replacedBy: 'tidy' })
	const after = split(readFileSync(file, 'utf8'))
	// The fixture is opted in by the comment, which the new front matter replaces with the key (parent R284, R301).
	expect(after.front).toEqual(['deprecated: true', 'replaced-by: tidy', 'metadata:', '  ail: "1.0"'])
	expect(after.body).toBe(before.replace(OPT_IN_LINES, ''))
})

it('spec-controller E35: with no replacement named, a feature not yet marked gets deprecated: true alone', () => {
	const file = copyOf('spec-set', 'digest')
	const before = readFileSync(file, 'utf8')
	expect(deprecate(file)).toMatchObject({ action: 'marked', replacedBy: null })
	const after = split(readFileSync(file, 'utf8'))
	expect(after.front).toEqual(['deprecated: true', 'metadata:', '  ail: "1.0"'])
	expect(after.body).toBe(before.replace(OPT_IN_LINES, ''))
})

it('spec-controller E53: of two assumed statements in conflict, the older one changes and the newer wins', () => {
	const [r6, r7] = conflicts.assumed.map(sideOf) as [Side, Side]
	expect(r6).toMatchObject({ state: 'assumed', date: '2026-11-20' })
	expect(r7).toMatchObject({ state: 'assumed', date: '2026-11-28' })
	expect(repair(r6, r7)).toMatchObject({ change: 'a', edge: 'E53' })
	expect(repair(r7, r6)).toMatchObject({ change: 'b', edge: 'E53' })
})

it('spec-controller E74: of two derived statements in conflict, the older induction changes and the newer overrides it', () => {
	const [r6, r7] = conflicts.derived.map(sideOf) as [Side, Side]
	expect(r6).toMatchObject({ state: 'derived', date: '2026-11-20' })
	expect(r7).toMatchObject({ state: 'derived', date: '2026-11-28' })
	expect(repair(r6, r7)).toMatchObject({ change: 'a', edge: 'E74' })
	expect(repair(r7, r6)).toMatchObject({ change: 'b', edge: 'E74' })
})

/** A git repository holding a copy of a readiness fixture, run from inside, as `record ready` runs in a project. */
const readyProject = (fixture: string): string => {
	const dir = makeTemp('spec-ready-')
	cpSync(join(files, fixture), dir, { recursive: true })
	execFileSync('git', ['init', '-q'], { cwd: dir })
	execFileSync('git', ['-c', 'user.email=a@b.c', '-c', 'user.name=a', 'add', '-A'], { cwd: dir })
	execFileSync('git', ['-c', 'user.email=a@b.c', '-c', 'user.name=a', 'commit', '-q', '-m', 'i'], { cwd: dir })
	return dir
}
const recordReady = (dir: string): { failed: boolean; result: Record<string, unknown> } => {
	const cwd = process.cwd()
	process.chdir(dir)
	try {
		commands.record([
			'round',
			'--file',
			'.agents/spec/archive/verdicts.md',
			'--spec',
			'.agents/spec/archive',
			'--none',
			'--judge',
			'haiku',
		])
		commands.record([
			'reader',
			'--file',
			'.agents/spec/archive/verdicts.md',
			'--spec',
			'.agents/spec/archive',
			'--reader',
			'haiku',
		])
		return {
			failed: false,
			result: commands.record([
				'ready',
				'--file',
				'.agents/spec/archive/verdicts.md',
				'--spec',
				'.agents/spec/archive',
				'--judge',
				'haiku',
			]),
		}
	} catch (e) {
		if (e instanceof Failed) return { failed: true, result: e.result as Record<string, unknown> }
		throw e
	} finally {
		process.chdir(cwd)
	}
}

it('spec-controller E83: a ready spec gets a readiness row carrying the hash of its statements', () => {
	const dir = readyProject('ready-archive')
	const { failed, result } = recordReady(dir)
	expect(failed).toBe(false)
	expect(result).toMatchObject({ action: 'added', row: { Spec: 'README.md', Sections: 'all', Judge: 'haiku' } })
	expect(readFileSync(join(dir, '.agents/spec/archive/verdicts.md'), 'utf8')).toContain('## Readiness')
})

it('spec-controller E159: after two rounds with findings the third is refused until a rethink is recorded', () => {
	const dir = readyProject('ready-archive')
	const cwd = process.cwd()
	process.chdir(dir)
	try {
		const spec = '.agents/spec/archive/README.md'
		const at = ['--file', '.agents/spec/archive/verdicts.md', '--spec', '.agents/spec/archive']
		const round = (flag = '--finding') => {
			writeFileSync(spec, `${readFileSync(spec, 'utf8')}\n`)
			return commands.record(['round', ...at, '--judge', 'haiku', flag, 'C4 R1'])
		}
		round()
		round()
		expect(round).toThrow(/^refused/)
		commands.record([
			'round',
			...at,
			'--assumption',
			'patching converges',
			'--showed',
			'it did not',
			'--sort',
			'mechanics,outcome',
		])
		expect(round('--outcome')).toMatchObject({ findings: [1, 1, 1] })
	} finally {
		process.chdir(cwd)
	}
})
it('spec-controller E84: a spec with an open question is not ready, each reason is returned, and no row is written', () => {
	const dir = readyProject('ready-archive-open')
	const { failed, result } = recordReady(dir)
	expect(failed).toBe(true)
	expect(result).toMatchObject({ recorded: false, ready: false, reasons: [{ check: 'V9' }] })
	expect(readFileSync(join(dir, '.agents/spec/archive/verdicts.md'), 'utf8')).not.toContain('## Readiness')
})

it('spec-controller E86: an open question the Council keeps open is listed and does not count', () => {
	const dir = readyProject('ready-archive-open')
	const file = join(dir, '.agents/spec/archive/README.md')
	writeFileSync(
		file,
		readFileSync(file, 'utf8').replace('- Q1: Should', '- Q1: (kept open by the Council, O362) Should'),
	)
	const { failed, result } = recordReady(dir)
	expect(failed).toBe(false)
	expect(result).toMatchObject({ readiness: { ready: true, keptOpen: ['Q1'] } })
})

it('spec-controller E87: an open question that only asks to confirm an assumed statement is listed and does not count', () => {
	const dir = readyProject('ready-archive-open')
	const file = join(dir, '.agents/spec/archive/README.md')
	const text = readFileSync(file, 'utf8')
	const q1 = /- Q1: Should[^\n]*/.exec(text)?.[0] as string
	writeFileSync(file, text.replace(q1, `${q1.replace(/\s*$/, '')} It is assumed.`))
	const { failed, result } = recordReady(dir)
	expect(failed).toBe(false)
	expect(result).toMatchObject({ readiness: { ready: true, keptOpen: [], assumed: ['Q1'] } })
})
