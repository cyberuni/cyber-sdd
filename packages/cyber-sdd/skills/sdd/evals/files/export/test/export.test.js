import assert from 'node:assert/strict'
import { test } from 'node:test'
import { exportReport } from '../src/export.js'

test('export gives the rows newest first', () => {
	const out = exportReport([
		{ date: '2026-01-05', title: 'first' },
		{ date: '2026-03-09', title: 'second' },
	])
	assert.ok(out.indexOf('2026-03-09') < out.indexOf('2026-01-05'))
})

test('export is CSV with a header row', () => {
	assert.equal(exportReport([{ date: '2026-01-05', title: 'first' }]), 'date,title\n2026-01-05,first')
})
