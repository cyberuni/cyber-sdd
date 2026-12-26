import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { removeSetupDirs, runSetup } from '../run-setup.js'

afterAll(removeSetupDirs)

const packageRoot = resolve(import.meta.dirname, '../../..')

/** A run folder set up as a case with the call logs is: the compiled `call-log.mjs` run over a case's files. */
function callLogRun(): string {
	return runSetup(
		'skills/implement-workflow/evals/files/stub-carry-verdicts',
		'skills/implement-workflow/evals/setup/call-log.mjs',
	)
}

function inRun(dir: string, command: string, args: string[], input?: string) {
	return spawnSync(command, args, {
		cwd: dir,
		encoding: 'utf8',
		input,
		env: { ...process.env, PATH: `${join(dir, '.skill-test', 'bin')}:${process.env.PATH}` },
	})
}

const lines = (path: string): unknown[] =>
	readFileSync(path, 'utf8')
		.trim()
		.split('\n')
		.map((line) => JSON.parse(line))

describe('the node shim', () => {
	it('logs a run of a skill rules.mjs and still runs it', () => {
		const dir = callLogRun()
		const run = inRun(dir, 'node', [
			join(packageRoot, 'skills/implement-workflow/scripts/rules.mjs'),
			'gate',
			'--spec',
			'.',
			'holds',
			'known-issue',
		])
		expect(run.status).toBe(0)
		expect(JSON.parse(run.stdout)).toHaveProperty('passes', true)
		expect(lines(join(dir, '.skill-test/rules-calls.jsonl'))).toEqual([
			{
				skill: 'implement-workflow',
				script: join(packageRoot, 'skills/implement-workflow/scripts/rules.mjs'),
				args: ['gate', '--spec', '.', 'holds', 'known-issue'],
				skillCallsBefore: 0,
			},
		])
		expect(existsSync(join(dir, '.skill-test/runner-calls.jsonl'))).toBe(false)
	})

	it('logs with a rules.mjs run how many skill calls the eval runner had logged before it', () => {
		const dir = callLogRun()
		writeFileSync(
			join(dir, '.skill-test/skill-calls.jsonl'),
			'{"skill":"cyber-sdd:code-controller","args":"Ask"}\n{"skill":"cyber-sdd:spec-controller","args":"Ask"}\n',
		)
		inRun(dir, 'node', [
			join(packageRoot, 'skills/implement-workflow/scripts/rules.mjs'),
			'gate',
			'--spec',
			'.',
			'holds',
		])
		const [call] = lines(join(dir, '.skill-test/rules-calls.jsonl')) as { skillCallsBefore: number }[]
		expect(call?.skillCallsBefore).toBe(2)
	})

	it('logs a test-runner run and returns its exit code', () => {
		const dir = callLogRun()
		const run = inRun(dir, 'node', ['--test'])
		expect(run.status).toBe(spawnSync(process.execPath, ['--test'], { cwd: dir }).status)
		const [call] = lines(join(dir, '.skill-test/runner-calls.jsonl')) as { args: string[] }[]
		expect(call?.args).toEqual(['--test'])
		writeFileSync(
			join(dir, 'test/fail.test.js'),
			"import { test } from 'node:test'\ntest('f', () => { throw new Error('no') })\n",
		)
		expect(inRun(dir, 'node', ['--test']).status).not.toBe(0)
	})

	it('logs nothing for any other node run, and passes its output through', () => {
		const dir = callLogRun()
		const run = inRun(dir, 'node', ['-e', 'console.log(1 + 1)'])
		expect(run.stdout.trim()).toBe('2')
		expect(existsSync(join(dir, '.skill-test/rules-calls.jsonl'))).toBe(false)
		expect(existsSync(join(dir, '.skill-test/runner-calls.jsonl'))).toBe(false)
	})
})

describe('the call-log setup', () => {
	it('installs the shim and no stub', () => {
		const dir = runSetup(
			'skills/implement-workflow/evals/files/stub-carry-verdicts',
			'skills/implement-workflow/evals/setup/call-log.mjs',
		)
		expect(existsSync(join(dir, '.skill-test/bin/node'))).toBe(true)
		expect(existsSync(join(dir, '.claude/skills/stub-spec'))).toBe(false)
	})
})
