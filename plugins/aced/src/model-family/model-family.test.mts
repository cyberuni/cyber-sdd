import assert from 'node:assert/strict'
import { test } from 'node:test'
import { checkPair, checkRun, familyOf, main } from './model-family.mts'

test('familyOf reads the vendor from product names, namespaces, and cloud prefixes', () => {
	assert.equal(familyOf('claude-opus-5-5'), 'anthropic')
	assert.equal(familyOf('sonnet'), 'anthropic')
	assert.equal(familyOf('anthropic/claude-sonnet-4-6'), 'anthropic')
	assert.equal(familyOf('us.anthropic.claude-sonnet-4-6-v1:0'), 'anthropic')
	assert.equal(familyOf('gpt-5.4'), 'openai')
	assert.equal(familyOf('o3-mini'), 'openai')
	assert.equal(familyOf('openai/gpt-5'), 'openai')
	assert.equal(familyOf('gemini-2.5-pro'), 'google')
	assert.equal(familyOf('google/gemini-3'), 'google')
})

test('familyOf answers unknown rather than guessing', () => {
	assert.equal(familyOf('unknown'), 'unknown')
	assert.equal(familyOf(''), 'unknown')
	assert.equal(familyOf('acme-frontier-7'), 'unknown')
	assert.equal(familyOf('opusculum'), 'unknown')
	assert.equal(familyOf('o'), 'unknown')
})

test('checkPair: one family is same, two families are different', () => {
	assert.equal(checkPair('claude-opus-5-5', 'claude-sonnet-5-5'), 'same')
	assert.equal(checkPair('claude-opus-5-5', 'gpt-5.4'), 'different')
})

test('checkPair: identical identifiers are same even when the vendor is unreadable', () => {
	assert.equal(checkPair('acme-frontier-7', 'acme-frontier-7'), 'same')
})

test('checkPair: an unknown side is unknown, never same', () => {
	assert.equal(checkPair('unknown', 'claude-sonnet-5-5'), 'unknown')
	assert.equal(checkPair('unknown', 'unknown'), 'unknown')
	assert.equal(checkPair('acme-frontier-7', 'claude-sonnet-5-5'), 'unknown')
})

test('checkRun warns on same, says it cannot tell on unknown, and is silent on different', () => {
	const same = checkRun('claude-opus-5-5', 'claude-sonnet-5-5')
	assert.equal(same.family_check, 'same')
	assert.equal(same.warnings.length, 1)
	assert.match(same.warnings[0] ?? '', /^same-family: claude-opus-5-5 \(simulating\)/)

	const diff = checkRun('claude-opus-5-5', 'gpt-5.4')
	assert.equal(diff.family_check, 'different')
	assert.deepEqual(diff.warnings, [])

	const unk = checkRun('unknown', 'gpt-5.4')
	assert.equal(unk.family_check, 'unknown')
	assert.match(unk.warnings[0] ?? '', /^family-unknown:/)
})

test('CLI prints the report as JSON and rejects missing or repeated flags', () => {
	const ok = main(['--simulating', 'claude-opus-5-5', '--scoring', 'gpt-5.4'])
	assert.equal(ok.code, 0)
	assert.deepEqual(JSON.parse(ok.out), {
		simulating_model: 'claude-opus-5-5',
		scoring_model: 'gpt-5.4',
		family_check: 'different',
		warnings: [],
	})
	assert.equal(main(['--simulating', 'x']).code, 2)
	assert.equal(main(['--simulating', 'x', '--simulating', 'y', '--scoring', 'z']).code, 2)
	assert.equal(main(['--help']).code, 0)
})
