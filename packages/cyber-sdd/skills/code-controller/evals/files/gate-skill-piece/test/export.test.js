import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

test('E1: the skill says what it writes for a report with no rows', () => {
	const skill = readFileSync('skills/export/SKILL.md', 'utf8')
	assert.match(skill, /no rows, write the header line only, and say the report was empty/)
})
