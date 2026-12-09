import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { runSetup } from '../run-setup.js'
import { featureOf, parseSections, pickReply, shapeOf, stubReply } from './eval-tools.js'

const packageRoot = resolve(import.meta.dirname, '../../..')

/** A run folder set up as a stub case is: the compiled `stubs.mjs` run over a case's files. */
function stubRun(): string {
	return runSetup('skills/implement/evals/files/stub-carry-verdicts', 'skills/implement/evals/setup/stubs.mjs')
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
		const dir = stubRun()
		const run = inRun(dir, 'node', [
			join(packageRoot, 'skills/implement/scripts/rules.mjs'),
			'gate',
			'holds',
			'known-issue',
		])
		expect(run.status).toBe(0)
		expect(JSON.parse(run.stdout)).toHaveProperty('passes', true)
		expect(lines(join(dir, '.skill-test/rules-calls.jsonl'))).toEqual([
			{
				skill: 'implement',
				script: join(packageRoot, 'skills/implement/scripts/rules.mjs'),
				args: ['gate', 'holds', 'known-issue'],
			},
		])
		expect(existsSync(join(dir, '.skill-test/runner-calls.jsonl'))).toBe(false)
	})

	it('logs a test-runner run and returns its exit code', () => {
		const dir = stubRun()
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
		const dir = stubRun()
		const run = inRun(dir, 'node', ['-e', 'console.log(1 + 1)'])
		expect(run.stdout.trim()).toBe('2')
		expect(existsSync(join(dir, '.skill-test/rules-calls.jsonl'))).toBe(false)
		expect(existsSync(join(dir, '.skill-test/runner-calls.jsonl'))).toBe(false)
	})
})

describe('the call-log setup', () => {
	it('installs the shim without the stubs', () => {
		const dir = runSetup(
			'skills/implement/evals/files/stub-carry-verdicts',
			'skills/implement/evals/setup/call-log.mjs',
		)
		expect(existsSync(join(dir, '.skill-test/bin/node'))).toBe(true)
		expect(existsSync(join(dir, '.claude/skills/stub-spec'))).toBe(false)
	})
})

describe('reply sections', () => {
	const file = `## Ask 1

first ask

## Ask 2

second ask

## Write

the write

## Reconcile 1

the reconcile
`
	it('splits numbered and unnumbered sections', () => {
		expect(parseSections(file).map((s) => [s.verb, s.n])).toEqual([
			['Ask', 1],
			['Ask', 2],
			['Write', undefined],
			['Reconcile', 1],
		])
	})

	it('gives the Nth call of a verb its Nth section, then falls back to the last numbered one', () => {
		expect(pickReply(file, 'Ask', 0)).toBe('first ask')
		expect(pickReply(file, 'Ask', 1)).toBe('second ask')
		expect(pickReply(file, 'Ask', 2)).toBe('second ask')
		expect(pickReply(file, 'Ask', 9)).toBe('second ask')
	})

	it('falls back to the unnumbered section of the verb, and to Ask when the call names no verb', () => {
		expect(pickReply(file, 'Write', 0)).toBe('the write')
		expect(pickReply(file, 'Write', 3)).toBe('the write')
		expect(pickReply(file, undefined, 0)).toBe('first ask')
	})

	it('names the verb with no section, and replies with a file that has none as a whole', () => {
		expect(pickReply('## Ask\n\nonly\n', 'Write', 0)).toBe('stub: no canned reply for Write')
		expect(pickReply('Recorded: R1 holds.\n', 'Write', 0)).toBe('Recorded: R1 holds.')
	})

	it('reads the verb a call starts with', () => {
		expect(shapeOf('Write: add R3 in .agents/spec/archive/README.md')).toBe('Write')
		expect(shapeOf('  Reconcile: a change landed')).toBe('Reconcile')
		expect(shapeOf('Ready: .agents/spec/archive')).toBe('Ready')
		expect(pickReply('## Ask\n\nasked\n\n## Ready\n\nready\n', 'Ready', 0)).toBe('ready')
		expect(shapeOf('ask the archive feature')).toBeUndefined()
	})
})

describe('stub replies by feature and by call', () => {
	function folder(files: Record<string, string>): string {
		const dir = runSetup(
			'skills/implement/evals/files/stub-carry-verdicts',
			'skills/implement/evals/setup/call-log.mjs',
		)
		for (const [path, text] of Object.entries(files)) {
			mkdirSync(join(dir, '.stub', ...path.split('/').slice(0, -1)), { recursive: true })
			writeFileSync(join(dir, '.stub', path), text)
		}
		return dir
	}

	it('prefers the feature folder the call names over the plain file', () => {
		const dir = folder({ 'spec.md': 'plain', 'archive/spec.md': 'archive reply', 'stale/spec.md': 'stale reply' })
		expect(featureOf('Ask: change archive#R1', join(dir, '.stub'))).toBe('archive')
		expect(stubReply({ runDir: dir, controller: 'spec', args: 'Ask: change archive#R1' })).toBe('archive reply')
		expect(stubReply({ runDir: dir, controller: 'spec', args: 'Ask: the stale feature' })).toBe('stale reply')
		expect(stubReply({ runDir: dir, controller: 'spec', args: 'Ask: something else' })).toBe('plain')
	})

	it('falls back to the plain file when the named feature has no file for the controller', () => {
		const dir = folder({ 'code.md': 'plain code', 'archive/spec.md': 'archive spec' })
		expect(stubReply({ runDir: dir, controller: 'code', args: 'Write: archive#R1' })).toBe('plain code')
	})

	it('does not take a name that only starts a longer word for the feature', () => {
		const dir = folder({ 'spec.md': 'plain', 'archive/spec.md': 'archive reply' })
		expect(stubReply({ runDir: dir, controller: 'spec', args: 'Ask: the archived branches' })).toBe('plain')
	})

	it('counts the calls of each verb per file, through stub-reply', () => {
		const dir = folder({
			'spec.md': '## Ask 1\n\nA1\n\n## Ask 2\n\nA2\n\n## Write\n\nW\n',
			'archive/spec.md': '## Ask 1\n\narchive A1\n',
		})
		const reply = (args: string) => inRun(dir, 'stub-reply', ['spec'], args).stdout.trim()
		expect(reply('Ask: one')).toBe('A1')
		expect(reply('Write: x')).toBe('W')
		expect(reply('Ask: two')).toBe('A2')
		expect(reply('Ask: three')).toBe('A2')
		expect(reply('Ask: archive')).toBe('archive A1')
		expect(reply('Ask: archive again')).toBe('archive A1')
	})

	it('says so when a controller has no reply file', () => {
		const dir = folder({ 'spec.md': 'plain' })
		expect(inRun(dir, 'stub-reply', ['code'], 'Ask: x').stdout.trim()).toBe('stub: no canned reply')
	})
})
