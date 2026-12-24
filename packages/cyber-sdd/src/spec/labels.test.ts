import { describe, expect, it } from 'vitest'
import { declaredItems, declaredLabels, declaredLabelsAt } from './labels.js'

describe('the labels a file declares (spec-integrity#R532, spec-integrity#R533, spec-integrity#R534)', () => {
	it('E1: a file is an AIL file when the comment line or metadata.ail opts it in, and no other does', () => {
		expect(declaredItems('---\nmetadata:\n  ail: "1.0"\n---\n\n- E1 a\n', 'a.md')).toBeDefined()
		expect(declaredItems('<!-- ail 1.0 -->\n\n- E1 a\n', 'a.md')).toBeDefined()
		expect(declaredItems('---\nmetadata:\n  other: x\n---\n\n- E1 a\n', 'a.md')).toBeUndefined()
		expect(declaredItems('- E1 a\n', 'a.md')).toBeUndefined()
	})
	it('E2: a label at a heading start, a table row first cell, or a list item start declares', () => {
		const text =
			'# T\n\n## E07 — a finding\n\n| ID | Text |\n|---|---|\n| E08 | x |\n\n- E09: x\n- **E10** x\n- **E11:** x\n- `E12` x\n'
		expect(declaredLabels(text)).toEqual(['E07', 'E08', 'E09', 'E10', 'E11', 'E12'])
	})
	it('E2: a bold label declares at a heading of any level, a list item, a paragraph, and a table cell, and a statement needs no id annotation', () => {
		const text =
			'<!-- ail 1.0 -->\n\n# T\n\n## **UC1** (approved) — T (A1)\n\n### **UC2** (induced) — U (A1)\n\n- **E1** (induced) a\n- **E2** (induced) b\n  <!-- ail sdd.from: x -->\n\n**E3.** text\n\n| **E4** | x |\n'
		expect(declaredLabels(text)).toEqual(['UC1', 'UC2', 'E1', 'E2', 'E3', 'E4'])
		// a spec with no `id` anywhere declares each item once through declaredItems
		const items = declaredItems(text, 'a.md')
		expect([...(items?.keys() ?? [])]).toEqual(['UC1', 'UC2', 'E1', 'E2', 'E3', 'E4'])
		for (const n of items?.values() ?? []) expect(n.count).toBe(1)
	})
	it('E2: a bare list item label still declares until the migration, and a group heading under Criteria declares nothing', () => {
		expect(declaredLabels('- E1 (induced) a\n  <!-- ail id: E1 -->\n')).toEqual(['E1'])
		const text =
			'# T\n\n## Use cases\n\n### **UC18** (approved) — T (A1)\n\n## Criteria\n\n### UC18\n\n- R1 a\n\n#### UC19\n\n## Other\n\n### UC20\n'
		expect(declaredLabels(text)).toEqual(['UC18', 'R1', 'UC20'])
		const old = '## Use cases\n\n### UC18 (approved) — T (A1)\n\n## Criteria\n\n### UC18\n'
		expect(declaredLabels(old)).toEqual(['UC18'])
	})
	it('E3: a paragraph that starts with a bold label declares, and an inline label does not', () => {
		expect(declaredLabels('**E07.** text\n\nsee E08 here\n\nE09 bare paragraph\n')).toEqual(['E07'])
		expect(declaredLabels('first\n**E07** continues the paragraph\n')).toEqual([])
	})
	it('E4: a follower is an end of line, a space, `.`, `:`, `)`, `|`, or an em dash, never `,` or `;`', () => {
		expect(declaredLabels('- E1\n- E2 x\n- E3. x\n- E4: x\n- E5) x\n- E6| x\n- E7— x\n')).toEqual([
			'E1',
			'E2',
			'E3',
			'E4',
			'E5',
			'E6',
			'E7',
		])
		expect(declaredLabels('- E1, E2\n- E3; x\n- E4-E5\n- E6x\n')).toEqual([])
	})
	it('E5: fenced code and front matter declare nothing', () => {
		expect(declaredLabels('---\n- E1\n---\n\n```\n- E2\n```\n\n- E3\n')).toEqual(['E3'])
	})
	it('E5: a decision-graph edge label in a mermaid fence declares nothing, and the fence belongs to the item that holds it', () => {
		expect(declaredLabels('- E1 a\n\n  ```mermaid\n  B -->|E46: x| C\n  ```\n- E2 b\n')).toEqual(['E1', 'E2'])
	})
	it('E6: digits are kept as written, and a label declared twice is listed twice', () => {
		expect(declaredLabels('- E01\n- E1\n- E1\n')).toEqual(['E01', 'E1', 'E1'])
	})
	it('E7: the ID of a section or an entry the model reads is declared with its extent, and an item both readers name counts once', () => {
		const text =
			'<!-- ail 1.0 -->\n\n# T\n\n- **R1** (approved) a.\n  <!-- ail sdd.from: G1 -->\n- R2 b, a plain label\n- R3: c\n- R3: d\n\n## Part\n<!-- ail id: part -->\n'
		const items = declaredItems(text, 'a.md')
		expect([...(items?.keys() ?? [])]).toEqual(['part', 'R1', 'R2', 'R3'])
		expect(items?.get('R1')?.count).toBe(1)
		expect(items?.get('R1')?.range?.startLine).toBe(5)
		expect(items?.get('R1')?.range?.endLine).toBe(6)
		expect(items?.get('part')?.count).toBe(1)
		expect(items?.get('R3')?.count).toBe(2)
	})
	it('E8: each label is listed with the line it opens on, in the order declaredLabels gives', () => {
		const text = '# T\n\n- R1 a\n- R2 b\n\n| ID |\n| --- |\n| A1 |\n\n- R1 again\n'
		expect(declaredLabelsAt(text)).toEqual([
			{ label: 'R1', line: 3 },
			{ label: 'R2', line: 4 },
			{ label: 'A1', line: 8 },
			{ label: 'R1', line: 10 },
		])
		expect(declaredLabelsAt(text).map((l) => l.label)).toEqual(declaredLabels(text))
	})
	it('E9: the bold heading of a code use case declares its ID once, the plain heading too until the migration, and a group heading under Criteria none', () => {
		const head = '---\nmetadata:\n  ail: "1.0"\n---\n\n# T\n\n## Use cases\n\n'
		const bold = `${head}### **UC1** (approved) — Keep a note (A1)\n<!-- ail sdd.serves: spec#R1 -->\n\n- **Trigger:** x.\n`
		expect(declaredItems(bold, 'src/a.spec.md')?.get('UC1')?.count).toBe(1)
		expect(declaredLabels(bold)).toEqual(['UC1'])
		expect(declaredLabels(`${head}### UC1 — Keep a note (A1)\n\n- **Trigger:** x.\n`)).toEqual(['UC1'])
		expect(declaredLabels(`${head.replace('Use cases', 'Criteria')}### UC1\n\n- **E1** (induced) a\n`)).toEqual(['E1'])
	})
})

describe('the one value that opts a file in (spec-integrity#R534)', () => {
	const doc = (ail: string) => `---\nmetadata:\n  ail: ${ail}\n---\n\n# T\n\n- **E1** text\n`
	it('E10: a file with front matter opts in only with the string "1.0"', () => {
		expect(declaredItems(doc('"1.0"'), 'a.md')?.has('E1')).toBe(true)
		for (const ail of ['"2.0"', '1.0', '"1"', 'yes']) expect(declaredItems(doc(ail), 'a.md'), ail).toBeUndefined()
		expect(declaredItems(doc('"2.0"').replace('# T', '<!-- ail 1.0 -->\n\n# T'), 'a.md')).toBeUndefined()
	})
})
