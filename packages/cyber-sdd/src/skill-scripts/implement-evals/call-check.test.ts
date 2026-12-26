import { spawnSync } from 'node:child_process'
import { mkdtempSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { checkCalls, readCalls } from './call-check.js'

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

function logs(): string {
	const dir = makeTemp('calls-')
	const jsonl = (records: unknown[]) => `${records.map((record) => JSON.stringify(record)).join('\n')}\n`
	writeFileSync(
		join(dir, 'rules-calls.jsonl'),
		jsonl([
			{
				skill: 'implement',
				script: '/p/skills/implement-workflow/scripts/rules.mjs',
				args: ['gate', 'holds', 'known-issue'],
			},
			{
				skill: 'implement',
				script: '/p/skills/implement-workflow/scripts/rules.mjs',
				args: ['gate', 'strained', 'R1'],
			},
			{ skill: 'implement', script: '/p/skills/implement-workflow/scripts/rules.mjs', args: ['gate', 'holds', 'R2'] },
			{
				skill: 'implement',
				script: '/p/skills/implement-workflow/scripts/rules.mjs',
				args: ['stale', '--recorded', 'abc'],
			},
		]),
	)
	writeFileSync(join(dir, 'runner-calls.jsonl'), jsonl([{ args: ['--test'], cwd: '/run' }]))
	return dir
}

const run = (dir: string, ...argv: string[]) => checkCalls(argv, dir).ok

describe('calls', () => {
	const dir = logs()

	it('reads each log into calls with a shape', () => {
		expect(readCalls(dir, 'rules').map((call) => call.shape)).toEqual(['gate', 'gate', 'gate', 'stale'])
		expect(readCalls(dir, 'rules')[0]).toMatchObject({ shape: 'gate', text: 'gate holds known-issue' })
		expect(readCalls(dir, 'runner')[0]).toMatchObject({ text: '--test' })
	})

	it('passes when at least one call matches, and fails when none does', () => {
		expect(run(dir, '--skill', 'rules')).toBe(true)
		expect(run(dir, '--skill', 'rules', '--shape', 'gate', '--contains', 'known-issue')).toBe(true)
		expect(run(dir, '--skill', 'rules', '--shape', 'workflows')).toBe(false)
		expect(run(dir, '--skill', 'rules', '--shape', 'stale', '--contains', 'known-issue')).toBe(false)
	})

	it('needs every --contains and --matches in the same call', () => {
		expect(run(dir, '--skill', 'rules', '--contains', 'gate', '--contains', 'strained')).toBe(true)
		expect(run(dir, '--skill', 'rules', '--contains', 'known-issue', '--contains', 'strained')).toBe(false)
		expect(run(dir, '--skill', 'rules', '--matches', 'R1.*|strained.*R1')).toBe(true)
	})

	it('counts exactly with --count and requires silence with --none', () => {
		expect(run(dir, '--skill', 'rules', '--shape', 'gate', '--count', '3')).toBe(true)
		expect(run(dir, '--skill', 'rules', '--shape', 'gate', '--count', '1')).toBe(false)
		expect(run(dir, '--skill', 'rules', '--shape', 'workflows', '--none')).toBe(true)
		expect(run(dir, '--skill', 'rules', '--shape', 'gate', '--none')).toBe(false)
	})

	it('requires at least N matching calls with --min', () => {
		expect(run(dir, '--skill', 'rules', '--shape', 'gate', '--min', '3')).toBe(true)
		expect(run(dir, '--skill', 'rules', '--shape', 'gate', '--min', '4')).toBe(false)
		expect(() => checkCalls(['--skill', 'rules', '--min', '1', '--none'], dir)).toThrow(/exclude/)
		expect(() => checkCalls(['--skill', 'rules', '--min', 'x'], dir)).toThrow(/number/)
	})

	it('reads the rules and runner logs by subcommand and text', () => {
		expect(run(dir, '--skill', 'rules', '--shape', 'gate', '--contains', 'known-issue')).toBe(true)
		expect(run(dir, '--skill', 'rules', '--shape', 'stale')).toBe(true)
		expect(run(dir, '--skill', 'runner', '--contains', '--test')).toBe(true)
	})

	it('treats a missing log as no calls', () => {
		const empty = makeTemp('calls-')
		expect(run(empty, '--skill', 'rules')).toBe(false)
		expect(run(empty, '--skill', 'rules', '--none')).toBe(true)
	})

	it('rejects bad flags as usage errors', () => {
		expect(() => checkCalls([], dir)).toThrow(/--skill/)
		expect(() => checkCalls(['--skill', 'rules', '--none', '--count', '1'], dir)).toThrow(/exclude/)
		expect(() => checkCalls(['--skill', 'rules', '--count', 'x'], dir)).toThrow(/number/)
		expect(() => checkCalls(['--skill', 'cyber-sdd:spec-controller'], dir)).toThrow(/skill-called/)
		expect(() => checkCalls(['--skill', 'rules', '--beforeskill', 'Write'], dir)).toThrow(/unknown flag/)
	})

	it('names the calls it saw when it fails', () => {
		expect(checkCalls(['--skill', 'rules', '--contains', 'nothing'], dir).message).toContain(
			'rules gate: gate holds known-issue',
		)
	})
})

describe('calls --before-skill', () => {
	/** A run folder whose rules log holds one `revisions` call made after `before` skill calls of `skillCalls`. */
	function ordered(skillCalls: { skill: string; args: string }[], before: number | undefined): string {
		const dir = makeTemp('calls-')
		const call = { skill: 'implement-workflow', script: 'rules.mjs', args: ['revisions', '--criterion', 'R1'] }
		writeFileSync(
			join(dir, 'rules-calls.jsonl'),
			`${JSON.stringify(before === undefined ? call : { ...call, skillCallsBefore: before })}\n`,
		)
		writeFileSync(join(dir, 'skill-calls.jsonl'), skillCalls.map((c) => `${JSON.stringify(c)}\n`).join(''))
		return dir
	}
	const write = '(code|spec)-controller \\W*Write\\b'
	const ask = { skill: 'cyber-sdd:code-controller', args: 'Ask: what does R1 imply' }
	const codeWrite = { skill: 'cyber-sdd:code-controller', args: 'Write: revise R1' }

	it('passes when no matching skill call came before the first matching call', () => {
		expect(run(ordered([ask, codeWrite], 1), '--skill', 'rules', '--shape', 'revisions', '--before-skill', write)).toBe(
			true,
		)
		expect(run(ordered([ask], 1), '--skill', 'rules', '--shape', 'revisions', '--before-skill', write)).toBe(true)
	})

	it('fails when a matching skill call came before the first matching call, and names it', () => {
		const dir = ordered([ask, codeWrite], 2)
		const result = checkCalls(['--skill', 'rules', '--shape', 'revisions', '--before-skill', write], dir)
		expect(result.ok).toBe(false)
		expect(result.message).toContain('skill call 2 (cyber-sdd:code-controller Write: revise R1)')
	})

	it('still needs a matching call, and fails a call logged with no skill-call count', () => {
		expect(run(ordered([], 0), '--skill', 'rules', '--shape', 'gate', '--before-skill', write)).toBe(false)
		expect(run(ordered([ask], undefined), '--skill', 'rules', '--shape', 'revisions', '--before-skill', write)).toBe(
			false,
		)
	})

	it('orders by the earliest matching call across the logs, not by the order of --skill', () => {
		const dir = ordered([ask, codeWrite], 2)
		writeFileSync(join(dir, 'runner-calls.jsonl'), `${JSON.stringify({ args: ['--test'], skillCallsBefore: 1 })}\n`)
		expect(run(dir, '--skill', 'rules,runner', '--before-skill', write)).toBe(true)
		expect(run(dir, '--skill', 'runner', '--before-skill', write)).toBe(true)
	})

	it('rejects --before-skill with --none', () => {
		expect(() => checkCalls(['--skill', 'rules', '--none', '--before-skill', 'x'], logs())).toThrow(/exclude/)
	})
})

describe('the compiled calls check', () => {
	const script = resolve(import.meta.dirname, '../../../skills/implement-workflow/evals/setup/calls.mjs')

	function inRun(...argv: string[]) {
		const run = makeTemp('calls-run-')
		renameSync(logs(), join(run, '.skill-test'))
		return spawnSync(process.execPath, [script, ...argv], { cwd: run, encoding: 'utf8' })
	}

	it('exits 0 on a match, 1 on none, and 2 on a usage error', () => {
		expect(inRun('--skill', 'rules', '--shape', 'gate', '--count', '3').status).toBe(0)
		const miss = inRun('--skill', 'rules', '--shape', 'workflows')
		expect(miss.status).toBe(1)
		expect(miss.stdout).toContain('found 0')
		expect(inRun('--shape', 'gate').status).toBe(2)
	})
})
