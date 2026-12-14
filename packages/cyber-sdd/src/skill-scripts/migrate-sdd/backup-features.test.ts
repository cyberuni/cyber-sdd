import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { backupFeatures } from './backup-features.js'

function tree(files: Record<string, string>): string {
	const cwd = mkdtempSync(join(tmpdir(), 'backup-features-'))
	for (const [path, text] of Object.entries(files)) {
		mkdirSync(dirname(join(cwd, path)), { recursive: true })
		writeFileSync(join(cwd, path), text)
	}
	return cwd
}

const feature = `Feature: Migrate skill scenario
  Scenario: Council invokes migrate
    Given a v1 project
    When the Council runs migrate-sdd
    Then the project lands on v2
`

describe('backupFeatures', () => {
	it('copies every .feature file, keeping its path relative to the source', () => {
		const cwd = tree({
			'packages/export/.agents/spec-v1/design/migrate-sdd.feature': feature,
			'packages/export/.agents/spec-v1/design/archive.feature': 'Feature: Archive\n',
			'packages/export/.agents/spec-v1/notes.md': 'not a feature\n',
		})
		const result = backupFeatures({
			cwd,
			source: 'packages/export/.agents/spec-v1',
			project: 'packages/export',
		})
		expect(result.code).toBe(0)
		expect(result.files.map((file) => file.from)).toEqual(['design/archive.feature', 'design/migrate-sdd.feature'])
		expect(result.files.map((file) => file.to)).toEqual([
			'packages/export/.agents/v1-features/design/archive.feature',
			'packages/export/.agents/v1-features/design/migrate-sdd.feature',
		])
		expect(existsSync(join(cwd, 'packages/export/.agents/v1-features/notes.md'))).toBe(false)
	})

	it('writes the same bytes as the source', () => {
		const cwd = tree({ 'src/design/archive.feature': feature })
		const result = backupFeatures({ cwd, source: 'src', project: 'pkg' })
		expect(result.code).toBe(0)
		const dest = join(cwd, 'pkg/.agents/v1-features/design/archive.feature')
		expect(readFileSync(dest).equals(Buffer.from(feature))).toBe(true)
		expect(result.files[0]?.bytes).toBe(Buffer.from(feature).length)
	})

	it('prints each Then line, and an empty list when the file has none', () => {
		const cwd = tree({
			'src/design/migrate-sdd.feature': feature,
			'src/design/empty.feature': 'Feature: Empty file kept for ACED\n# No scenarios on purpose.\n',
		})
		const result = backupFeatures({ cwd, source: 'src', project: 'pkg' })
		expect(result.code).toBe(0)
		expect(result.files.find((file) => file.from.endsWith('empty.feature'))?.then).toEqual([])
		expect(result.files.find((file) => file.from.endsWith('migrate-sdd.feature'))?.then).toEqual([
			'the project lands on v2',
		])
	})

	it('leaves the source file in place', () => {
		const cwd = tree({ 'src/design/archive.feature': feature })
		const result = backupFeatures({ cwd, source: 'src', project: 'pkg' })
		expect(result.code).toBe(0)
		expect(readFileSync(join(cwd, 'src/design/archive.feature'), 'utf8')).toBe(feature)
	})

	it('writes only under the project v1-features folder', () => {
		const cwd = tree({
			'src/design/archive.feature': feature,
			'src/.aced/skill.md': 'leave me\n',
		})
		const result = backupFeatures({ cwd, source: 'src', project: 'pkg' })
		expect(result.code).toBe(0)
		expect(existsSync(join(cwd, 'pkg/.agents/v1-features/design/archive.feature'))).toBe(true)
		expect(existsSync(join(cwd, 'pkg/evals'))).toBe(false)
		expect(existsSync(join(cwd, 'pkg/.aced'))).toBe(false)
		expect(readFileSync(join(cwd, 'src/.aced/skill.md'), 'utf8')).toBe('leave me\n')
		expect(result.stderr).toBe('')
	})

	it('exits non-zero when the source is missing and writes nothing', () => {
		const cwd = tree({})
		const result = backupFeatures({ cwd, source: 'missing', project: 'pkg' })
		expect(result.code).toBe(1)
		expect(result.stdout).toBe('')
		expect(existsSync(join(cwd, 'pkg/.agents/v1-features'))).toBe(false)
	})
})
