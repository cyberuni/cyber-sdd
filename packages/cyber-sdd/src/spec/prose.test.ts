import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { checkProject } from './project.js'
import { writeSection } from './prose.js'
import { createProjectSpec } from './spec-create.js'

let root: string
const SPEC = '.agents/spec/spec.md'
const at = (path: string) => join(root, path)
const put = (path: string, text: string) => {
	mkdirSync(dirname(at(path)), { recursive: true })
	writeFileSync(at(path), text)
}
const get = (path: string) => readFileSync(at(path), 'utf8')
const history = () => []
const write = (section: string, text: string, spec = SPEC) =>
	writeSection(root, { spec: at(spec), section, text }, { history })
const refused = (section: string, text: string, reason: string, spec = SPEC) => {
	const before = get(SPEC)
	expect(write(section, text, spec)).toMatchObject({ written: false, reason })
	expect(get(SPEC)).toBe(before)
}

beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'spec-prose-'))
	put('package.json', '{}\n')
	createProjectSpec(root, { title: 'Billing', outcome: 'Customers are billed.', cwd: root }, { history })
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

describe('write a section of prose (spec-integrity#UC35)', () => {
	it("E1: a new spec's What takes the text in place of its placeholder, no other section changed, and the graph is valid", () => {
		const before = get(SPEC)
		expect(write('What', 'Nobody is billed.\n\nThis bills them.')).toMatchObject({
			written: true,
			file: SPEC,
			section: 'What',
			added: false,
		})
		expect(get(SPEC)).toBe(before.replace('## What\n\nNone yet.', '## What\n\nNobody is billed.\n\nThis bills them.'))
		expect(checkProject(root).valid).toBe(true)
	})
	it('E2: the last section is replaced, the file ending in one newline', () => {
		write('references', 'Research: skipped, small.')
		expect(get(SPEC).endsWith('## References\n\nResearch: skipped, small.\n')).toBe(true)
		expect(checkProject(root).valid).toBe(true)
	})
	it('E3: a section a project spec lacks is added in the order of the sections', () => {
		put(SPEC, get(SPEC).replace('## What\n\nNone yet.\n\n', ''))
		expect(write('What', 'A problem.')).toMatchObject({ written: true, added: true })
		expect(get(SPEC)).toContain('## What\n\nA problem.\n\n## Key terms\n')
	})
	it('E4: a section that holds statements or open questions is refused', () => {
		refused('Criteria', 'Text.', 'statements')
		refused('Open questions', 'Text.', 'statements')
		put(SPEC, `${get(SPEC)}\n## Context\n\n- **W1** (assumed) a cause.\n  <!-- ail -->\n`)
		refused('Context', 'Text.', 'statements')
	})
	it('E5: a text that is empty, holds a heading, an ID, or an open fence is refused', () => {
		for (const text of ['  \n', '## Criteria', '- Q1: which?', '- R1 (assumed) a rule.', '```\ncode'])
			refused('What', text, 'usage')
	})
	it('E6: a section or a spec file that does not exist is refused', () => {
		refused('Nonesuch', 'Text.', 'section')
		refused('What', 'Text.', 'missing', '.agents/spec/none.md')
	})
})
