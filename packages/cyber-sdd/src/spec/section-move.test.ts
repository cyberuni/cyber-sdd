import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { checkProject } from './project.js'
import { moveSection, type SectionMoveInput } from './section-move.js'

let root: string
const SPEC = '.agents/spec/spec.md'
const REAL = '.agents/spec/realization.md'
const at = (path: string) => join(root, path)
const put = (path: string, text: string) => {
	mkdirSync(dirname(at(path)), { recursive: true })
	writeFileSync(at(path), text)
}
const get = (path: string) => readFileSync(at(path), 'utf8')
const history = () => []
const stmt = (id: string) => `- **${id}** (assumed) text of ${id}.\n  <!-- ail -->\n`
const graph = (id: string) =>
	`## ${id}\n\n- **${id}.1** (assumed) Council -> \`a\`: integration test \`a.test.ts\` \`t\`.\n  <!-- ail sdd.from: ${id} -->\n`
const head = '---\nmetadata:\n  ail: "1.0"\n  ail.implements.project-spec: ./spec.md\n---\n\n# Realization\n\n'
const UNTRACED = '## Untraced\n\n- R4\n'
const real = (...ids: string[]) => `${head}${[...ids.map(graph), UNTRACED].join('\n')}`
const move = (input: Omit<SectionMoveInput, 'spec'>, spec = SPEC) =>
	moveSection(root, { spec: at(spec), ...input }, { history })

beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'section-move-'))
	put('package.json', '{}\n')
	put(SPEC, `---\nmetadata:\n  ail: "1.0"\n---\n\n# S\n\n## Criteria\n\n${['R1', 'R2', 'R3', 'R4'].map(stmt).join('')}`)
	put(REAL, real('R1', 'R2', 'R3'))
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

describe('move a section of a realization (spec-integrity#UC36)', () => {
	it('E1: a section goes before the one named, its lines unchanged, and the graph is valid', () => {
		expect(move({ criterion: 'R3', before: 'R1' })).toMatchObject({ moved: true, file: REAL, before: 'R1' })
		expect(get(REAL)).toBe(real('R3', 'R1', 'R2'))
		expect(checkProject(root).valid).toBe(true)
	})
	it('E2: with none named a section goes last, before Untraced', () => {
		expect(move({ criterion: 'R1' }, REAL)).toMatchObject({ moved: true, before: null })
		expect(get(REAL)).toBe(real('R2', 'R3', 'R1'))
		expect(checkProject(root).valid).toBe(true)
	})
	it('E3: a criterion with no section, and Untraced, are refused', () => {
		for (const input of [{ criterion: 'R4' }, { criterion: 'Untraced' }, { criterion: 'R1', before: 'R9' }])
			expect(move(input)).toMatchObject({ moved: false, reason: 'no-section' })
		expect(get(REAL)).toBe(real('R1', 'R2', 'R3'))
	})
	it('E4: a move that leaves the section where it is is refused', () => {
		for (const input of [{ criterion: 'R3' }, { criterion: 'R1', before: 'R2' }, { criterion: 'R1', before: 'R1' }])
			expect(move(input)).toMatchObject({ moved: false, reason: 'no-effect' })
	})
	it('E5: a spec with no realization is refused', () => {
		rmSync(at(REAL))
		expect(move({ criterion: 'R1' })).toMatchObject({ moved: false, reason: 'missing' })
	})
})
