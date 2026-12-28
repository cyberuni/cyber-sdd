import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { lacks, questions, questionsIn } from './questions.js'

let root: string
beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'questions-'))
	mkdirSync(join(root, '.agents/spec/archive'), { recursive: true })
	writeFileSync(join(root, 'package.json'), '{}')
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

const spec = (...items: string[]) => `# T\n\n## Open questions\n\n${items.join('\n')}\n\n## References\n\nNone.\n`
const put = (...items: string[]) => writeFileSync(join(root, '.agents/spec/archive/README.md'), spec(...items))

describe('the open questions of a feature, and those a hand edit left', () => {
	it('E1: each question that waits is listed with its text, one kept open too, and one that only confirms an assumed statement is not', () => {
		put('- Q1: which prefix?', '- Q2: (kept open by the Council) which color?', '- Q3: R1 says so. It is assumed.')
		expect(questions(root, 'archive').questions.map((q) => q.id)).toEqual(['Q1', 'Q2'])
		expect(questions(root, 'archive').next).toEqual([])
		put('None.')
		expect(questions(root, 'archive')).toEqual({ feature: 'archive', questions: [], next: [] })
		expect(() => questions(root, 'gone')).toThrow('no spec in .agents/spec/gone')
	})
	it('E2: a question that a hand edit left is told by the commit after its ID, and the next step names it', () => {
		put(
			'- Q1: (edit 1a2b3c4) R4 has no goal. Who needs it?',
			'- Q2: R1 or R2, since edit 1a2b3c4?',
			'- Q3: (edit `1a2b3c4d`, kept open by the Council) R3?',
		)
		const r = questions(root, 'archive')
		expect(r.questions.map((q) => [q.id, q.edit])).toEqual([
			['Q1', '1a2b3c4'],
			['Q2', undefined],
			['Q3', '1a2b3c4d'],
		])
		expect(r.next).toEqual([
			expect.stringMatching(/^a hand edit of the code left Q1, Q3: .* whatever the request says$/),
		])
	})
	it('E3: a question that a hand edit leaves names its commit and a statement', () => {
		const lack = (item: string) => lacks(questionsIn(spec(item))[0] as never)
		expect(lack('- Q1: (edit 1a2b3c4) R1 says so. Which?')).toBeUndefined()
		expect(lack('- Q1: (edit 1a2b3c4) UC1 says so. Which?')).toBeUndefined()
		expect(lack('- Q1: (edit 1a2b3c4) export#R1 says so. Which?')).toBeUndefined()
		expect(lack('- Q1: R1 says so. Which?')).toContain('does not say which edit raised it')
		expect(lack('- Q1: (edit 1a2b3c4) which prefix should branches get, as in Q2?')).toContain('names no statement')
	})
	it('E4: the command prints it, from the skill that reads the request', () => {
		put('- Q1: (edit 1a2b3c4) R4 has no goal. Who needs it?')
		const script = resolve(import.meta.dirname, '../../skills/sdd/scripts/rules.mjs')
		const run = (...args: string[]) =>
			spawnSync('node', [script, 'questions', ...args], { cwd: root, encoding: 'utf8' })
		expect(JSON.parse(run('archive').stdout)).toEqual(questions(root, 'archive'))
		expect(run().status).toBe(2)
	})
})
