import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { compactEntry } from './compact.js'
import { REGISTRY_FILE } from './registry.js'

const DESIGN = '.agents/spec/README.md'
const RECORD = '.agents/spec/changes.md'
const OLD =
	'# Changes\n\n## R1\n\nCouncil: "keep it short".\n\nLater, Council: “only this” and "drop that".\n\n## R2\n\nSource: two.\n'
const ONE = 'Decided by the Council: "keep it short" and “only this”.'

let root: string
const at = (path: string) => join(root, path)
const get = (path: string) => readFileSync(at(path), 'utf8')
const put = (path: string, text: string) => {
	mkdirSync(dirname(at(path)), { recursive: true })
	writeFileSync(at(path), text)
}

beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'compact-'))
	put(
		DESIGN,
		'---\nmetadata:\n  ail: "1.0"\n---\n\n# T\n\n## Requirements\n\n- **R1** (decided) one.\n  <!-- ail -->\n- **R2** (derived) two.\n  <!-- ail sdd.from: R1 -->\n- **R3** (approved) three.\n  <!-- ail -->\n',
	)
	put(RECORD, OLD)
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

const run = (record: string, statement = 'R1') => compactEntry(root, { statement, record })

describe('compact the record entry of a settled statement (project-spec#R292, project-spec#R293)', () => {
	it('E1: the paragraph replaces the paragraphs of the entry, the other entries and the spec are left, and the registry is written', () => {
		const spec = get(DESIGN)
		expect(run(ONE)).toMatchObject({ compacted: true, id: 'R1', record: RECORD, registry: 'created' })
		expect(get(RECORD)).toBe(`# Changes\n\n## R1\n\n${ONE}\n\n## R2\n\nSource: two.\n`)
		expect(get(DESIGN)).toBe(spec)
		expect(existsSync(at(REGISTRY_FILE))).toBe(true)
	})
	it('E2: a text that is empty, more than one line, or a heading is refused', () => {
		for (const text of [' ', 'a\n\nb', 'a\nb', '## R9'])
			expect(run(text)).toMatchObject({ compacted: false, reason: 'usage' })
		expect(get(RECORD)).toBe(OLD)
	})
	it('E3: the entry of an unsettled statement is refused', () => {
		expect(run('Two.', 'R2')).toMatchObject({ compacted: false, reason: 'unsettled' })
		expect(get(RECORD)).toBe(OLD)
	})
	it('E4: a statement that is missing, or has no entry, is refused', () => {
		expect(run('x.', 'R9')).toMatchObject({ compacted: false, reason: 'missing' })
		expect(run('x.', 'R3')).toMatchObject({ compacted: false, reason: 'entry' })
		expect(get(RECORD)).toBe(OLD)
	})
	it('E5: a quotation the entry does not hold word for word is refused and named', () => {
		const r = run('Council: "keep it shorter".')
		expect(r).toMatchObject({ compacted: false, reason: 'quote' })
		expect(r).toMatchObject({ message: expect.stringContaining('"keep it shorter"') })
		expect(get(RECORD)).toBe(OLD)
	})
	it('E6: the quotations the entry held that the paragraph does not are listed', () => {
		expect(run(ONE)).toMatchObject({ dropped: ['drop that'] })
	})
	it('E7: a paragraph the entry already is refused as unchanged', () => {
		run(ONE)
		expect(run(ONE)).toMatchObject({ compacted: false, reason: 'unchanged' })
	})
	it("E9: a use case's field bullet is refused, its use case's entry named", () => {
		put(
			DESIGN,
			`${get(DESIGN)}\n### **UC1** — One\n<!-- ail -->\n\n(decided)\n\n- Success (approved) the success.\n  <!-- ail -->\n`,
		)
		const r = run('One.', `${at(DESIGN)}#UC1 Success`)
		expect(r).toMatchObject({ compacted: false, reason: 'form' })
		expect(r).toMatchObject({ message: expect.stringContaining(`compact ${DESIGN}#UC1`) })
		expect(get(RECORD)).toBe(OLD)
	})
	it('E8: rules.mjs compact gives the result of compactEntry, exits 0, 1 for a refusal, and 2 for a wrong usage', () => {
		const script = join(import.meta.dirname, '../../skills/spec-controller/scripts/rules.mjs')
		const exec = (...args: string[]) => spawnSync('node', [script, 'compact', ...args], { cwd: root, encoding: 'utf8' })
		const ok = exec(`${at(DESIGN)}#R1`, '--record', ONE)
		expect(ok.status).toBe(0)
		expect(JSON.parse(ok.stdout)).toMatchObject({ compacted: true, id: 'R1', dropped: ['drop that'] })
		const bad = exec('R2', '--record', 'x.', '--root', root)
		expect(bad.status).toBe(1)
		expect(JSON.parse(bad.stdout)).toMatchObject({ compacted: false, reason: 'unsettled' })
		expect(exec('R1').status).toBe(2)
	})
})
