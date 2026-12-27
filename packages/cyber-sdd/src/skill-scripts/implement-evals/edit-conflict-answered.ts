#!/usr/bin/env node
// Setup of the case update-answer-keep-edit: update-edit-conflict after its run, which closed with its question open in
// the spec and the Council's hand edit left uncommitted. The run itself asks the question, so it reads as the script
// words it now, with what waits on the answer.
import './edit-conflict.js'
import { done, report, start } from '../../carry/carry.js'

const root = process.cwd()
start(root, ['archive'])
let at = done(root, 'derive', {
	statements: [
		{
			text: '`archive` returns the name of a merged branch as `old/<name>`',
			source: 'src/archive.js',
			matches: { 'archive#R1': 'contradicts', 'archive#R3': 'contradicts', 'src/archive.spec.md#E1': 'contradicts' },
		},
	],
})
if (at.step === 'check')
	at = done(root, 'check', {
		old: [{ failure: 'E1: archive returns merged branches under archive/', statement: 'archive#R1' }],
	})
if (at.step !== 'report') throw new Error(`the run stands at ${at.step}, not at its question`)
report(root)
