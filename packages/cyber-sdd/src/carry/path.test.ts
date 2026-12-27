import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createStatement } from '../spec/create.js'
import { updateStatement } from '../spec/statement-update.js'
import { recordRound } from '../verdicts/rounds.js'
import { recordRow } from '../verdicts/settle.js'
import { done, type Next, report, start } from './carry.js'

// The whole printed path of each way an edit goes up, as an agent that knows nothing else reads it. Set CARRY_PRINT to
// see the instructions.
let root: string
const put = (p: string, text: string) => {
	mkdirSync(dirname(join(root, p)), { recursive: true })
	writeFileSync(join(root, p), text)
}
const git = (...a: string[]) => execFileSync('git', a, { cwd: root, encoding: 'utf8' })
const SPEC = '.agents/spec/archive/README.md'

beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'carry-path-'))
	git('init', '-q')
	git('config', 'user.email', 't@example.com')
	git('config', 'user.name', 't')
	git('config', 'core.hooksPath', '.git/hooks')
	put('package.json', '{"type":"module","scripts":{"test":"node --test"}}\n')
	put(
		SPEC,
		'# Archive\n\n## Criteria\n\n- **R1** (approved) names are kept.\n  <!-- ail -->\n- **R3** (derived) one each.\n  <!-- ail sdd.from: R1 -->\n\n## Open questions\n\nNone open.\n',
	)
	put('src/archive.js', 'export const archive = (names) => names\n')
	put('test/archive.test.js', "import '../src/archive.js'\n")
	git('add', '-A')
	git('commit', '-q', '-m', 'base')
	put('src/archive.js', 'export const archive = (names) => [...names].sort()\n')
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

const statement = (relation: string, matches?: string) => ({
	statements: [
		{ text: 'names come sorted.', source: 'src/archive.js', ...(matches ? { matches: { [matches]: relation } } : {}) },
	],
})
/** Answers each step as an agent would, printing what it was told, and returns the steps taken. */
function walk(derived: unknown, answers: Partial<Record<Next['step'], () => object>>): string[] {
	const steps: string[] = []
	let next = start(root, ['archive'])
	while (next.step !== 'report') {
		if (process.env.CARRY_PRINT) process.stdout.write(`${JSON.stringify(next, null, 1)}\n`)
		steps.push(next.step)
		// An agent is told the command for every step it has to hand back.
		expect(next.command).toContain(`carry done ${next.step}`)
		next = done(
			root,
			next.step,
			(next.step === 'derive' ? derived : (answers[next.step]?.() ?? {})) as Record<string, unknown>,
		)
	}
	if (process.env.CARRY_PRINT) process.stdout.write(`${JSON.stringify([next, report(root)], null, 1)}\n`)
	return steps
}

describe('the printed path of carry (carry.spec.md)', () => {
	/** The judge passes the spec, and its missing sections still hold it. */
	const held = () => {
		recordRound(
			{ root, file: join(root, '.agents/spec/archive/verdicts.md'), spec: join(root, SPEC) },
			{ judge: 'haiku', findings: [] },
		)
		return {}
	}
	it('E25: a new behavior', () => {
		const place = () => {
			createStatement(
				root,
				{ spec: join(root, SPEC), section: 'Criteria', prefix: 'R', state: 'derived', text: 'sorted.', from: ['R1'] },
				{},
			)
			return {}
		}
		expect(walk(statement('new'), { place, ready: held })).toEqual(['derive', 'place', 'ready'])
	})
	it('E25: a replaced statement', () => {
		const place = () => {
			updateStatement(root, { statement: `${SPEC}#R3`, cwd: root, text: 'one each, sorted.' }, { history: () => [] })
			return {}
		}
		expect(walk(statement('contradicts', 'archive#R3'), { place, ready: held })).toEqual(['derive', 'place', 'ready'])
	})
	it('E25: an asked statement', () => {
		expect(walk(statement('contradicts', 'archive#R1'), {})).toEqual(['derive'])
	})
	it('E25: a conservative change', () => {
		const recorded = () => {
			recordRow({
				root,
				file: '.agents/spec/archive/verdicts.md',
				kind: 'project',
				criterion: 'R3',
				verdict: 'holds',
				judged: 'archive.test.js',
				inputs: [`${SPEC}#R3`],
			})
			return {}
		}
		const committed = () => {
			git('add', '-A')
			git('commit', '-q', '-m', 'the work')
			return {}
		}
		expect(
			walk(statement('same', 'archive#R3'), {
				judge: () => ({ findings: [] }),
				verdicts: recorded,
				review: () => ({ findings: [] }),
				commit: committed,
			}),
		).toEqual(['derive', 'judge', 'verdicts', 'review', 'commit'])
	})
})
