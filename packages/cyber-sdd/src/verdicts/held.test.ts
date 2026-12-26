import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { commands, needsSpec } from '../skill-scripts/rules.js'
import { removeSpec } from '../spec/spec-remove.js'
import { HELD, heldIn, holdStatement, releaseHeld, waiting } from './held.js'

const SPEC = '.agents/spec/archive/spec.md'
const FOLDER = '.agents/spec/archive'
const CODE = 'src/archive.spec.md'

let root: string
const at = (path: string) => join(root, path)
const put = (path: string, text: string) => {
	mkdirSync(dirname(at(path)), { recursive: true })
	writeFileSync(at(path), text)
}
const get = (path: string) => readFileSync(at(path), 'utf8')
const stmt = (id: string, state: string, ann = '') =>
	`- **${id}** (${state}) text of ${id}.\n  <!-- ail${ann === '' ? '' : ` ${ann}`} -->\n`
const spec = (...items: string[]) =>
	`---\nmetadata:\n  ail: "1.0"\n---\n\n# T\n\n## Criteria\n\n${items.join('')}\n## Notes\n\nplain.\n`
const hold = (statement: string, approvedBy?: string) => holdStatement(root, { statement, approvedBy, cwd: root })
const release = (held: string, to: string) => releaseHeld(root, { held, to, cwd: root })

beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'held-'))
	put(
		SPEC,
		spec(stmt('R1', 'decided'), stmt('R2', 'assumed'), stmt('R3', 'derived', 'sdd.from: R1'), stmt('R4', 'assumed')),
	)
	put(CODE, spec(stmt('E1', 'assumed')))
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

describe('the statements a review moves out of a spec', () => {
	it('E1: an unsettled statement leaves the spec and is kept beside it', () => {
		expect(hold('R2')).toMatchObject({ done: true, id: 'R2', left: 1 })
		expect(get(SPEC)).not.toContain('text of R2')
		expect(heldIn(at(FOLDER))).toEqual([expect.stringMatching(/^R2 \(assumed\) text of R2\./)])
		hold('R3')
		expect(heldIn(at(FOLDER)).map((e) => e.split('\n')[0])).toEqual([
			'R2 (assumed) text of R2.',
			'R3 (derived) text of R3. [from: R1]',
		])
	})
	it('E1: the whole statement and its record are kept, and both go when it is released', () => {
		put(
			SPEC,
			spec(
				'- **R2** (assumed) a table follows:\n  - one\n  - two\n  <!-- ail sdd.why: speed -->\n',
				stmt('R4', 'assumed'),
			),
		)
		put('.agents/spec/archive/changes.md', '# Changes\n\n## R2\n\nCouncil: "keep it fast".\n')
		hold('R2')
		hold('R4')
		const [first] = heldIn(at(FOLDER))
		for (const part of ['  - one', '  - two', 'sdd.why: speed', 'keep it fast']) expect(first).toContain(part)
		release(`${FOLDER}#R2`, `${CODE}#E1`)
		expect(heldIn(at(FOLDER))).toEqual([expect.stringMatching(/^R4 /)])
		expect(get(`${FOLDER}/${HELD}`)).not.toContain('keep it fast')
	})
	it('E5: only a code spec statement, or one created in the spec since it left, takes a held statement', () => {
		hold('R2')
		expect(release(`${FOLDER}#R2`, `${SPEC}#R1`)).toMatchObject({
			done: false,
			message: expect.stringMatching(/no statement of a code spec/),
		})
		put('.agents/spec/other/spec.md', spec(stmt('R9', 'assumed')))
		expect(release(`${FOLDER}#R2`, '.agents/spec/other/spec.md#R9')).toMatchObject({ done: false })
		expect(heldIn(at(FOLDER))).toHaveLength(1)
		put(SPEC, get(SPEC).replace('## Notes', `${stmt('R8', 'assumed')}\n## Notes`))
		expect(release(`${FOLDER}#R2`, `${SPEC}#R8`)).toMatchObject({ done: true, left: 0 })
		const record = get(`${FOLDER}/changes.md`)
		expect(record).toMatch(/## R8\n\nHolds what R2 of/)
		expect(record).toMatch(/## R2\n\nMoved: now \[R8\]\(spec\.md\)/)
	})
	it("E7: the old ID points at the new one, and the new one's record keeps the Council's words", () => {
		put(SPEC, spec(stmt('R1', 'decided', 'sdd.from: cyber-sdd#9'), stmt('R2', 'assumed')))
		put(`${FOLDER}/changes.md`, '# Changes\n\n## R1\n\nCouncil 2026-01-01: "keep the first copy".\n')
		hold('R1', 'cyber-sdd#9 Q4')
		expect(get(`${FOLDER}/changes.md`)).not.toContain('keep the first copy')
		release(`${FOLDER}#R1`, `${CODE}#E1`)
		expect(get(`${FOLDER}/changes.md`)).toMatch(
			/## R1\n\nMoved: now \[E1\]\(\.\.\/\.\.\/\.\.\/src\/archive\.spec\.md\)/,
		)
		const record = get('src/archive.changes.md')
		for (const kept of ['## E1', 'R1 (decided) text of R1.', 'cyber-sdd#9', 'cyber-sdd#9 Q4', 'keep the first copy'])
			expect(record).toContain(kept)
		expect(commands['check-spec']([root])).toMatchObject({ valid: true })
	})
	it("E2: a settled statement moves only with the Council's approval", () => {
		const before = get(SPEC)
		expect(hold('R1')).toMatchObject({ done: false, message: expect.stringMatching(/Council's approval/) })
		expect(hold('R1', ' ')).toMatchObject({ done: false })
		expect(get(SPEC)).toBe(before)
		expect(existsSync(at(`${FOLDER}/${HELD}`))).toBe(false)
	})
	it('E2: with the approval, the kept line says who gave it', () => {
		put(SPEC, spec(stmt('R1', 'approved'), stmt('R2', 'assumed')))
		expect(hold('R1', '#9 Q50')).toMatchObject({ done: true })
		expect(heldIn(at(FOLDER))[0]).toMatch(/^R1 \(approved\) text of R1\. \[moved with the approval of: #9 Q50\]/)
	})
	it('E3: a statement that cannot be removed stays in the spec and is not held', () => {
		put(SPEC, spec(stmt('R2', 'assumed'), stmt('R3', 'derived', 'sdd.from: R2')))
		const before = get(SPEC)
		expect(hold('R2')).toMatchObject({ done: false, message: expect.stringMatching(/R3/) })
		expect(get(SPEC)).toBe(before)
		expect(existsSync(at(`${FOLDER}/${HELD}`))).toBe(false)
	})
	it('E4: only a statement of a project or feature spec is held', () => {
		expect(hold('E1')).toMatchObject({
			done: false,
			message: expect.stringMatching(/not in a project or feature spec/),
		})
		expect(hold('R9')).toMatchObject({ done: false })
	})
	it('E5: a held statement is dropped only once the statement that says it is there, and the file goes with the last', () => {
		hold('R2')
		hold('R4')
		expect(release(`${FOLDER}#R2`, `${CODE}#E9`)).toMatchObject({ done: false })
		expect(release(`${FOLDER}#R7`, `${CODE}#E1`)).toMatchObject({
			done: false,
			message: expect.stringMatching(/not held/),
		})
		expect(heldIn(at(FOLDER))).toHaveLength(2)
		expect(release(`${FOLDER}#R2`, `${CODE}#E1`)).toMatchObject({ done: true, left: 1 })
		expect(heldIn(at(FOLDER))).toEqual([expect.stringMatching(/^R4 /)])
		release(`${FOLDER}#R4`, `${CODE}#E1`)
		expect(existsSync(at(`${FOLDER}/${HELD}`))).toBe(false)
	})
	it('E6: the commands fail on a refusal', () => {
		expect(() => commands.hold(['R1', '--root', root])).toThrow()
		const cwd = process.cwd()
		process.chdir(root)
		try {
			expect(commands.hold(['R2', '--root', root])).toMatchObject({ done: true })
			expect(() => commands.release([`${FOLDER}#R2`, '--to', 'R9', '--root', root])).toThrow()
			expect(commands.release([`${FOLDER}#R2`, '--to', `${CODE}#E1`, '--root', root])).toMatchObject({ done: true })
		} finally {
			process.chdir(cwd)
		}
	})
	it('E8: `held` names each statement a spec folder holds, and fails while one waits', () => {
		const cwd = process.cwd()
		process.chdir(root)
		try {
			expect(commands.held([FOLDER])).toEqual({ specs: [] })
			hold('R2')
			expect(waiting([FOLDER], root)).toEqual([{ spec: FOLDER, held: ['R2 (assumed) text of R2.'], blocks: true }])
			expect(() => commands.held([FOLDER])).toThrow()
			expect(() => commands.held(['.agents/spec/nothing'])).toThrow(/no spec folder/)
		} finally {
			process.chdir(cwd)
		}
	})
	it('E9: a gate over a spec that holds a statement does not pass, and names it', () => {
		const cwd = process.cwd()
		process.chdir(root)
		try {
			expect(commands.gate(['--spec', FOLDER, 'holds'])).toMatchObject({ passes: true })
			hold('R2')
			expect(commands.gate(['--spec', FOLDER, 'holds'])).toMatchObject({
				passes: false,
				held: [{ spec: FOLDER, held: ['R2 (assumed) text of R2.'] }],
			})
			release(`${FOLDER}#R2`, `${CODE}#E1`)
			expect(commands.gate(['--spec', FOLDER, 'holds'])).toMatchObject({ passes: true })
		} finally {
			process.chdir(cwd)
		}
	})
	it('E10: the workflow gate is refused when it names no spec', () => {
		expect(() => needsSpec(['gate', 'holds'])).toThrow(/--spec/)
		expect(() => needsSpec(['gate', '--spec', FOLDER, 'holds'])).not.toThrow()
		expect(() => needsSpec(['stale'])).not.toThrow()
	})
	it('E11: what a deprecated feature holds is named and blocks nothing', () => {
		hold('R2')
		put(SPEC, get(SPEC).replace('metadata:', 'deprecated: true\nmetadata:'))
		expect(waiting([FOLDER], root)).toMatchObject([{ blocks: false }])
	})
	it('E11: reads the deprecation of a spec with CRLF line endings', () => {
		hold('R2')
		put(SPEC, get(SPEC).replace('metadata:', 'deprecated: true\nmetadata:').replaceAll('\n', '\r\n'))
		expect(waiting([FOLDER], root)).toMatchObject([{ blocks: false }])
	})
	it('E12: removing a spec removes what it held', () => {
		hold('R2')
		rmSync(join(root, CODE))
		const done = removeSpec(root, { file: FOLDER, reason: 'the feature is deleted', cwd: root })
		expect(done).toMatchObject({ done: true })
		expect(existsSync(join(root, FOLDER, HELD))).toBe(false)
	})
})
