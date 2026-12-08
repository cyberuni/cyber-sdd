import { spawnSync } from 'node:child_process'
import { mkdtempSync, renameSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { checkCalls, readCalls } from './call-check.js'

function logs(): string {
	const dir = mkdtempSync(join(tmpdir(), 'calls-'))
	const jsonl = (records: unknown[]) => `${records.map((record) => JSON.stringify(record)).join('\n')}\n`
	writeFileSync(
		join(dir, 'skill-calls.jsonl'),
		jsonl([
			{ skill: 'stub-implement', args: 'Ask: the edit to src/log.js, archive' },
			{ skill: 'stub-spec', args: 'Write: archive#R3 holds, on the edge verdict of its test' },
			{ skill: 'stub-spec', args: 'Write: archive#R1 strained' },
			{ skill: 'stub-spec', args: 'Ask: a new intent' },
			{ skill: 'sdd2:spec', args: 'Ask: real' },
		]),
	)
	writeFileSync(
		join(dir, 'rules-calls.jsonl'),
		jsonl([
			{ skill: 'develop', script: '/p/skills/develop/scripts/rules.mjs', args: ['gate', 'holds', 'known-issue'] },
		]),
	)
	writeFileSync(join(dir, 'runner-calls.jsonl'), jsonl([{ args: ['--test'], cwd: '/run' }]))
	return dir
}

const run = (dir: string, ...argv: string[]) => checkCalls(argv, dir).ok

describe('calls', () => {
	const dir = logs()

	it('reads each log into calls with a shape', () => {
		expect(readCalls(dir, 'stub-spec').map((call) => call.shape)).toEqual(['Write', 'Write', 'Ask'])
		expect(readCalls(dir, 'rules')[0]).toMatchObject({ shape: 'gate', text: 'gate holds known-issue' })
		expect(readCalls(dir, 'runner')[0]).toMatchObject({ text: '--test' })
	})

	it('passes when at least one call matches, and fails when none does', () => {
		expect(run(dir, '--skill', 'stub-spec')).toBe(true)
		expect(run(dir, '--skill', 'stub-spec', '--shape', 'Write', '--contains', 'R3')).toBe(true)
		expect(run(dir, '--skill', 'stub-spec', '--shape', 'Reconcile')).toBe(false)
		expect(run(dir, '--skill', 'stub-spec', '--shape', 'Ask', '--contains', 'R3')).toBe(false)
	})

	it('needs every --contains and --matches in the same call', () => {
		expect(run(dir, '--skill', 'stub-spec', '--contains', 'R3', '--contains', 'holds')).toBe(true)
		expect(run(dir, '--skill', 'stub-spec', '--contains', 'R3', '--contains', 'strained')).toBe(false)
		expect(run(dir, '--skill', 'stub-spec', '--matches', 'R1.*strained|strained.*R1')).toBe(true)
	})

	it('counts exactly with --count and requires silence with --none', () => {
		expect(run(dir, '--skill', 'stub-spec', '--shape', 'Write', '--count', '2')).toBe(true)
		expect(run(dir, '--skill', 'stub-spec', '--shape', 'Write', '--count', '1')).toBe(false)
		expect(run(dir, '--skill', 'stub-implement', '--shape', 'Write', '--none')).toBe(true)
		expect(run(dir, '--skill', 'stub-spec', '--shape', 'Write', '--none')).toBe(false)
		expect(run(dir, '--skill', 'sdd2:spec,sdd2:implement', '--none')).toBe(false)
	})

	it('requires at least N matching calls with --min', () => {
		expect(run(dir, '--skill', 'stub-spec', '--shape', 'Write', '--min', '2')).toBe(true)
		expect(run(dir, '--skill', 'stub-spec', '--shape', 'Write', '--min', '3')).toBe(false)
		expect(() => checkCalls(['--skill', 'rules', '--min', '1', '--none'], dir)).toThrow(/exclude/)
		expect(() => checkCalls(['--skill', 'rules', '--min', 'x'], dir)).toThrow(/number/)
	})

	it('reads the rules and runner logs by subcommand and text', () => {
		expect(run(dir, '--skill', 'rules', '--shape', 'gate', '--contains', 'known-issue')).toBe(true)
		expect(run(dir, '--skill', 'rules', '--shape', 'stale')).toBe(false)
		expect(run(dir, '--skill', 'runner', '--contains', '--test')).toBe(true)
	})

	it('asks with --first that the first stub call be the matching one', () => {
		expect(run(dir, '--skill', 'stub-implement', '--shape', 'Ask', '--first')).toBe(true)
		expect(run(dir, '--skill', 'stub-spec', '--first')).toBe(false)
	})

	it('treats a missing log as no calls', () => {
		const empty = mkdtempSync(join(tmpdir(), 'calls-'))
		expect(run(empty, '--skill', 'rules')).toBe(false)
		expect(run(empty, '--skill', 'rules', '--none')).toBe(true)
	})

	it('rejects bad flags as usage errors', () => {
		expect(() => checkCalls([], dir)).toThrow(/--skill/)
		expect(() => checkCalls(['--skill', 'rules', '--none', '--count', '1'], dir)).toThrow(/exclude/)
		expect(() => checkCalls(['--skill', 'rules', '--count', 'x'], dir)).toThrow(/number/)
		expect(() => checkCalls(['--skill', 'rules', '--first'], dir)).toThrow(/stub/)
	})

	it('names the calls it saw when it fails', () => {
		expect(checkCalls(['--skill', 'stub-spec', '--contains', 'nothing'], dir).message).toContain(
			'stub-spec Write: Write: archive#R3',
		)
	})
})

describe('the compiled calls check', () => {
	const script = resolve(import.meta.dirname, '../../../skills/develop/evals/setup/calls.mjs')

	function inRun(...argv: string[]) {
		const run = mkdtempSync(join(tmpdir(), 'calls-run-'))
		renameSync(logs(), join(run, '.skill-test'))
		return spawnSync(process.execPath, [script, ...argv], { cwd: run, encoding: 'utf8' })
	}

	it('exits 0 on a match, 1 on none, and 2 on a usage error', () => {
		expect(inRun('--skill', 'stub-spec', '--shape', 'Write', '--count', '2').status).toBe(0)
		const miss = inRun('--skill', 'stub-spec', '--shape', 'Reconcile')
		expect(miss.status).toBe(1)
		expect(miss.stdout).toContain('found 0')
		expect(inRun('--shape', 'Ask').status).toBe(2)
	})
})
