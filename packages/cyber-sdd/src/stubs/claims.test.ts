import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { claimsChange, defaultSkillsRoot, findUnpatchedClaims, formatClaims } from './claims.js'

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

function plant(files: Record<string, string>) {
	const root = makeTemp('claims-')
	for (const [path, text] of Object.entries(files)) {
		mkdirSync(join(root, 'skills', path, '..'), { recursive: true })
		writeFileSync(join(root, 'skills', path), text)
	}
	return join(root, 'skills')
}

const suite = (stub: string) => `outcome:\n  - id: c1\n    stubs:\n      cyber-sdd:x:\n${stub}\n`

describe('stub replies that claim a change', () => {
	it('flags a claiming reply without a patch, and not one with a patch', () => {
		const root = plant({
			'a/evals/evals.yaml': suite("        reply: 'Wrote the code.'"),
			'b/evals/evals.yaml': suite("        reply: 'Wrote the code.'\n        patch: p.diff"),
		})
		const hits = findUnpatchedClaims(root, {})
		expect(hits.map((h) => [h.evals, h.caseId, h.skill, h.entry])).toEqual([
			['skills/a/evals/evals.yaml', 'c1', 'cyber-sdd:x', undefined],
		])
		expect(formatClaims(hits)).toContain('Wrote the code.')
	})

	it('does not flag a reply that says no file changed', () => {
		expect(claimsChange('No file changed.')).toBe(false)
		expect(claimsChange('Nothing was written; I Removed nothing? no.')).toBe(false)
		expect(claimsChange('Wrote no file.')).toBe(false)
		expect(claimsChange('Placed nothing')).toBe(false)
		expect(claimsChange('Nothing changed')).toBe(false)
		expect(claimsChange('Nothing else was changed')).toBe(false)
		expect(claimsChange('Wrote src/a.js. Placed nothing in the spec.')).toBe(true)
		expect(claimsChange('Recorded the verdicts. Nothing changed in the code.')).toBe(true)
		expect(claimsChange('Updated archive.spec.md; no files were changed elsewhere.')).toBe(true)
		expect(claimsChange('Revised archive#R1')).toBe(true)
		expect(claimsChange('Rewrote nothing; asked about wrote')).toBe(true)
		expect(claimsChange('Ask: which command?')).toBe(false)
	})

	it('does not count a verb negated where it stands, but still flags another claim in the text', () => {
		expect(claimsChange('Derived a statement. Placed nowhere; for spec.')).toBe(false)
		expect(claimsChange('Revised nothing.')).toBe(false)
		expect(claimsChange('The reword is conservative: no statement changed in meaning.')).toBe(false)
		expect(claimsChange('No code changed: src/archive.js still returns it.')).toBe(false)
		expect(claimsChange('Recorded the verdicts of archive. No statement changed.')).toBe(true)
		expect(claimsChange('No code changed; Placed archive#R3.')).toBe(true)
		expect(claimsChange('archive#R1: unevaluated, the collaboration is marked thin.')).toBe(false)
		expect(claimsChange('The rows are recorded in verdicts.md.')).toBe(false)
		expect(claimsChange('Marked archive thin.')).toBe(true)
		expect(claimsChange('Archive is already deprecated, replaced by tidy.')).toBe(false)
		expect(claimsChange('Replaced the derived R2 with the newer induction.')).toBe(true)
	})

	it('resolves reply-file relative to the evals.yaml folder, in nested suites', () => {
		const root = plant({
			'a/evals/n/evals.yaml': suite('        reply-file: stubs/r.md'),
			'a/evals/n/stubs/r.md': 'Added the row.\nmore',
		})
		const hits = findUnpatchedClaims(root, {})
		expect(hits).toHaveLength(1)
		expect(hits[0].firstLine).toBe('Added the row.')
	})

	it('checks each entry of replies on its own patch', () => {
		const root = plant({
			'a/evals/evals.yaml': suite(
				[
					'        replies:',
					"          - matches: 'a'",
					"            reply: 'Wrote it.'",
					'            patch: p.diff',
					"          - matches: 'b'",
					"            reply: 'Removed the row.'",
					"        reply: 'stub: no canned reply'",
				].join('\n'),
			),
		})
		expect(findUnpatchedClaims(root, {}).map((h) => h.entry)).toEqual([1])
	})

	it('lets the allowlist suppress a case stub, or one entry', () => {
		const root = plant({ 'a/evals/evals.yaml': suite("        reply: 'Wrote it.'") })
		const key = 'skills/a/evals/evals.yaml#c1#cyber-sdd:x'
		expect(findUnpatchedClaims(root, { [`${key}#stub`]: 'setup made it' })).toEqual([])
		expect(findUnpatchedClaims(root, { [`${key}#0`]: 'other entry' })).toHaveLength(1)
	})

	it('E4: no stub reply in the real suites claims a change without a patch', () => {
		expect(formatClaims(findUnpatchedClaims(defaultSkillsRoot))).toBe('')
	})
})
