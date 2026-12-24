import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { gitIn, removeSetupDirs, runSetup } from '../run-setup.js'
import { insertAfterLastCriterion, insertRecordEntry } from './setup.js'

afterAll(removeSetupDirs)

const r3 = '- **R3** (directed) new.\n  <!-- ail -->'

describe('insertAfterLastCriterion', () => {
	it('inserts below the last criterion annotation, not between its text and annotation', () => {
		const text =
			'## Criteria\n\n- **R1** (approved) one.\n  <!-- ail -->\n- **R2** (approved) two.\n  <!-- ail -->\n\n## References\n'
		expect(insertAfterLastCriterion(text, r3)).toBe(
			'## Criteria\n\n- **R1** (approved) one.\n  <!-- ail -->\n- **R2** (approved) two.\n  <!-- ail -->\n- **R3** (directed) new.\n  <!-- ail -->\n\n## References\n',
		)
	})

	it('skips the wrapped lines of the last criterion text', () => {
		const text = '- **R2** (approved) two,\n  wrapped.\n  <!-- ail -->\n'
		expect(insertAfterLastCriterion(text, r3)).toBe(`- **R2** (approved) two,\n  wrapped.\n  <!-- ail -->\n${r3}\n`)
	})

	it('throws when the last criterion has no annotation', () => {
		expect(() => insertAfterLastCriterion('- **R2** (approved) two.\n\n## References\n', r3)).toThrow(
			/no ail annotation/,
		)
	})

	it('throws when there is no criterion', () => {
		expect(() => insertAfterLastCriterion('## Criteria\n', r3)).toThrow(/no criterion/)
	})
})

describe('insertRecordEntry', () => {
	it('adds the entry after the last criterion entry, before the next heading', () => {
		const text = '# Changes\n\n## R2\n\nfrom G1\n\n## Section: Archive\n\nline\n'
		expect(insertRecordEntry(text, 'R3', 'opening')).toBe(
			'# Changes\n\n## R2\n\nfrom G1\n\n## R3\n\nopening\n\n## Section: Archive\n\nline\n',
		)
	})

	it('appends the entry when the last criterion entry ends the file', () => {
		expect(insertRecordEntry('# Changes\n\n## R2\n\nfrom G1\n', 'R3', 'opening')).toBe(
			'# Changes\n\n## R2\n\nfrom G1\n\n## R3\n\nopening\n',
		)
	})

	it('appends the entry when there is no criterion entry', () => {
		expect(insertRecordEntry('# Changes\n\n## G1\n\nx\n', 'R1', 'opening')).toBe(
			'# Changes\n\n## G1\n\nx\n\n## R1\n\nopening\n',
		)
	})
})

it('update-known-issues commits R3 below R2 annotation, with its record entry, and marks it known-issue', () => {
	const dir = runSetup('skills/sdd/evals/files/mapped', 'skills/sdd/evals/setup/update-known-issues.mjs')
	const spec = readFileSync(join(dir, '.agents/spec/archive/README.md'), 'utf8')
	expect(spec).toContain(
		'  <!-- ail sdd.from: src/archive.js, UC1 -->\n- **R3** (directed) `archive` leaves out the branches named in `.archiveignore`.\n  <!-- ail sdd.serves: UC1 -->\n',
	)
	expect(readFileSync(join(dir, '.agents/spec/archive/changes.md'), 'utf8')).toMatch(
		/^## R3\n\nDirected by the Council on 2026-11-20, which marked it known-issue: the format of \.archiveignore/m,
	)
	expect(readFileSync(join(dir, '.agents/spec/archive/verdicts.md'), 'utf8')).toMatch(/^\| R3 \| known-issue \|/m)
	expect(gitIn(dir, 'status', '--porcelain')).toBe('')
})

it('resume-known-issues commits R4 below R3 annotation, with its record entry', () => {
	const dir = runSetup('skills/sdd/evals/files/session', 'skills/sdd/evals/setup/resume-known-issues.mjs')
	const spec = readFileSync(join(dir, '.agents/spec/stale/README.md'), 'utf8')
	expect(spec).toContain('  <!-- ail sdd.from: src/stale.js, UC1 -->\n- **R4** (directed) `stale` leaves out')
	expect(readFileSync(join(dir, '.agents/spec/stale/changes.md'), 'utf8')).toMatch(
		/^## R3\n\n[^\n]*\n\n## R4\n\nDirected by the Council/m,
	)
	expect(readFileSync(join(dir, '.agents/spec/stale/verdicts.md'), 'utf8')).toMatch(/^\| R4 \| known-issue \|/m)
	expect(gitIn(dir, 'status', '--porcelain', '--', '.agents/spec')).toBe('')
	expect(readFileSync(join(dir, '.git/repobuddy/checkpoints/stale.md'), 'utf8')).toContain('## NEXT: resume here')
})
