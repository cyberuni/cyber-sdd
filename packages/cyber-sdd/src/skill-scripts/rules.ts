// The deterministic verdict rules (parent spec R184) as a CLI. It parses arguments and prints JSON; the rules are in src/verdicts/.
// This is the one shared source (R201): the table of subcommands. Each skill's own entry, src/skill-scripts/rules/<skill>.ts,
// serves only the subcommands its skill text calls (R202); any other is the usual usage error.
// Full usage: rules.mjs record functional|design|thin --file <path> --criterion <id> ... (record.spec.md) | roll-up [--thin] <verdict>... | gate <verdict>... | hash --input <path>... | stale --recorded <the row's Inputs cell>
//   | already-failing --base <verdict|none> --touched <yes|no> | flaky --result pass|fail ...
//   | next --standing <verdict|none> --run <verdict> | config get <key> | config set <key> <value> [--user]
import { execFileSync } from 'node:child_process'
import { homedir } from 'node:os'
import { type ConfigLocation, getConfig, isKey, setConfig } from '../verdicts/config.js'
import { formatInputs, hashInputs, parseInputs, staleness } from '../verdicts/hash.js'
import { writeRow } from '../verdicts/record.js'
import {
	alreadyFailing,
	type BaseVerdict,
	flakyRerun,
	gate,
	isVerdict,
	nextVerdict,
	rollUp,
	type Verdict,
} from '../verdicts/verdicts.js'
import { one, parse, UsageError } from './cli.js'

function verdict(v: string | undefined): Verdict {
	if (v === undefined || !isVerdict(v)) throw new UsageError(`unknown verdict: ${v ?? '(missing)'}`)
	return v
}

function base(v: string | undefined): BaseVerdict {
	return v === 'none' ? 'none' : verdict(v)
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

export type Args = string[]
export const commands = {
	'roll-up': (args: Args) => {
		const { flags, rest } = parse(args, ['thin'])
		return rollUp(rest.map(verdict), flags.has('thin'))
	},
	gate: (args: Args) => gate(args.map(verdict)),
	hash: (args: Args) => {
		const { flags } = parse(args)
		const inputs = flags.get('input') ?? []
		if (inputs.length === 0) throw new UsageError('--input is required at least once')
		return { inputs: formatInputs(hashInputs(process.cwd(), inputs)) }
	},
	stale: (args: Args) => {
		const { flags } = parse(args)
		// A row that records only a commit, written before R196, has no hashes to compare: stale and unknown.
		const recorded = flags.has('recorded') ? one(flags, 'recorded') : ''
		if (recorded === '' && !flags.has('commit') && !flags.has('recorded')) {
			throw new UsageError("--recorded is required: the row's Inputs cell")
		}
		return staleness(process.cwd(), parseInputs(recorded))
	},
	'already-failing': (args: Args) => {
		const { flags } = parse(args)
		const touched = one(flags, 'touched')
		if (touched !== 'yes' && touched !== 'no') throw new UsageError('--touched is yes or no')
		return { alreadyFailing: alreadyFailing(base(one(flags, 'base')), touched === 'yes') }
	},
	flaky: (args: Args) => {
		const { flags } = parse(args)
		const results = (flags.get('result') ?? []).map((r) => {
			if (r !== 'pass' && r !== 'fail') throw new UsageError(`--result is pass or fail, got ${r}`)
			return r === 'pass'
		})
		const needed = Number(getConfig('flakyReruns', location()).value)
		return flakyRerun(results, needed)
	},
	record: (args: Args) => {
		const { flags, rest } = parse(args, ['remove'])
		const kind = rest[0]
		if (kind !== 'functional' && kind !== 'design' && kind !== 'thin') {
			throw new UsageError('record takes functional, design, or thin')
		}
		const optional = (name: string) => (flags.has(name) ? one(flags, name) : undefined)
		try {
			return writeRow({
				file: one(flags, 'file'),
				kind,
				criterion: one(flags, 'criterion'),
				verdict: optional('verdict'),
				case: optional('case'),
				judged: optional('judged'),
				judge: optional('judge'),
				unsettled: optional('unsettled'),
				reason: optional('reason'),
				found: optional('found'),
				inputs: flags.get('input'),
				remove: flags.has('remove'),
			})
		} catch (e) {
			throw new UsageError(e instanceof Error ? e.message : String(e))
		}
	},
	next: (args: Args) => {
		const { flags } = parse(args)
		return nextVerdict(base(one(flags, 'standing')), verdict(one(flags, 'run')))
	},
	config: (args: Args) => {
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
	},
} satisfies Record<string, (args: Args) => unknown>

export type Subcommand = keyof typeof commands

/** Runs argv against the named subcommands only; any other, excluded or unknown, is a usage error. */
export function serve(names: readonly Subcommand[], argv: string[]): unknown {
	const [cmd, ...args] = argv
	if (cmd === undefined || !(names as readonly string[]).includes(cmd)) {
		throw new UsageError(`unknown subcommand: ${cmd ?? '(none)'}`)
	}
	return commands[cmd as Subcommand](args)
}
