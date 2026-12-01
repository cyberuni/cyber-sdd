#!/usr/bin/env node
// The deterministic verdict rules (parent spec R184) as a CLI. It parses arguments and prints JSON; the rules are in src/verdicts/.
// Usage: rules.mjs roll-up [--thin] <verdict>... | gate <verdict>... | stale --commit <sha> --input <path>...
//   | already-failing --base <verdict|none> --touched <yes|no> | flaky --result pass|fail ...
//   | next --standing <verdict|none> --run <verdict> | config get <key> | config set <key> <value> [--user]
import { execFileSync } from 'node:child_process'
import { homedir } from 'node:os'
import { type ConfigLocation, getConfig, isKey, setConfig } from '../verdicts/config.js'
import {
	alreadyFailing,
	type BaseVerdict,
	flakyRerun,
	gate,
	isStale,
	isVerdict,
	nextVerdict,
	rollUp,
	type Verdict,
} from '../verdicts/verdicts.js'

class UsageError extends Error {}

const out = (v: unknown): void => {
	process.stdout.write(`${JSON.stringify(v)}\n`)
}

function verdict(v: string | undefined): Verdict {
	if (v === undefined || !isVerdict(v)) throw new UsageError(`unknown verdict: ${v ?? '(missing)'}`)
	return v
}

function base(v: string | undefined): BaseVerdict {
	return v === 'none' ? 'none' : verdict(v)
}

// Splits `--name value` flags from positionals; a flag may repeat. `--user` is a bare flag.
function parse(args: string[], bare: string[] = []): { flags: Map<string, string[]>; rest: string[] } {
	const flags = new Map<string, string[]>()
	const rest: string[] = []
	for (let i = 0; i < args.length; i++) {
		const a = args[i] as string
		if (!a.startsWith('--')) {
			rest.push(a)
			continue
		}
		const name = a.slice(2)
		if (bare.includes(name)) {
			flags.set(name, [...(flags.get(name) ?? []), 'true'])
			continue
		}
		const value = args[++i]
		if (value === undefined) throw new UsageError(`--${name} needs a value`)
		flags.set(name, [...(flags.get(name) ?? []), value])
	}
	return { flags, rest }
}

function one(flags: Map<string, string[]>, name: string): string {
	const v = flags.get(name)
	if (v?.length !== 1) throw new UsageError(`--${name} is required once`)
	return v[0] as string
}

function location(): ConfigLocation {
	let repoRoot = process.cwd()
	try {
		repoRoot = execFileSync('git', ['rev-parse', '--show-toplevel'], {
			encoding: 'utf8',
			stdio: ['ignore', 'pipe', 'ignore'],
		}).trim()
	} catch {}
	return { repoRoot, home: homedir() }
}

function run(argv: string[]): unknown {
	const [cmd, ...args] = argv
	switch (cmd) {
		case 'roll-up': {
			const { flags, rest } = parse(args, ['thin'])
			return rollUp(rest.map(verdict), flags.has('thin'))
		}
		case 'gate':
			return gate(args.map(verdict))
		case 'stale': {
			const { flags } = parse(args)
			const commit = one(flags, 'commit')
			const inputs = flags.get('input') ?? []
			if (inputs.length === 0) throw new UsageError('--input is required at least once')
			const changed = execFileSync('git', ['diff', '--name-only', `${commit}..HEAD`], { encoding: 'utf8' })
				.split('\n')
				.filter(Boolean)
			return isStale(changed, inputs)
		}
		case 'already-failing': {
			const { flags } = parse(args)
			const touched = one(flags, 'touched')
			if (touched !== 'yes' && touched !== 'no') throw new UsageError('--touched is yes or no')
			return { alreadyFailing: alreadyFailing(base(one(flags, 'base')), touched === 'yes') }
		}
		case 'flaky': {
			const { flags } = parse(args)
			const results = (flags.get('result') ?? []).map((r) => {
				if (r !== 'pass' && r !== 'fail') throw new UsageError(`--result is pass or fail, got ${r}`)
				return r === 'pass'
			})
			const needed = Number(getConfig('flakyReruns', location()).value)
			return flakyRerun(results, needed)
		}
		case 'next': {
			const { flags } = parse(args)
			return nextVerdict(base(one(flags, 'standing')), verdict(one(flags, 'run')))
		}
		case 'config': {
			const { flags, rest } = parse(args, ['user'])
			const [action, key, value] = rest
			if (!key || !isKey(key)) throw new UsageError(`unknown setting: ${key ?? '(missing)'}`)
			if (action === 'get') return { key, ...getConfig(key, location()) }
			if (action === 'set') {
				if (value === undefined) throw new UsageError('config set needs a value')
				const r = setConfig(key, value, flags.has('user') ? 'user' : 'repo', location())
				if (!r.ok) throw new UsageError(r.reason)
				return { key, value: r.value, file: r.path }
			}
			throw new UsageError('config takes get or set')
		}
		default:
			throw new UsageError(`unknown subcommand: ${cmd ?? '(none)'}`)
	}
}

try {
	out(run(process.argv.slice(2)))
} catch (e) {
	process.stderr.write(`${e instanceof Error ? e.message : String(e)}\n`)
	process.exitCode = e instanceof UsageError ? 2 : 1
}
