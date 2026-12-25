// The `calls` check of the acceptance evals: decides from the call logs of a run, `rules-calls.jsonl` and
// `runner-calls.jsonl` (the shim's, see `eval-tools.ts`), whether a call happened, so a case proves what a skill did
// rather than what its reply says. A call to another skill is a `skill-called` check of the eval runner, not this one.
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { one, parse, UsageError } from '../cli.js'

type Call = { skill: string; shape: string | undefined; text: string; index: number; skillCallsBefore?: number }

const bare = ['none']
const known = ['skill', 'shape', 'contains', 'matches', 'count', 'min', 'before-skill', ...bare]

function lines(path: string): unknown[] {
	if (!existsSync(path)) return []
	return readFileSync(path, 'utf8')
		.split('\n')
		.filter((line) => line.trim() !== '')
		.map((line) => JSON.parse(line))
}

/** The calls of one log: a `rules` call's shape is its subcommand, a `runner` call's its first argument. */
export function readCalls(dir: string, skill: string): Call[] {
	if (skill !== 'rules' && skill !== 'runner')
		throw new UsageError(`--skill is rules or runner, not ${skill}; a skill call is a skill-called check`)
	return lines(join(dir, `${skill}-calls.jsonl`)).map((record, index) => {
		const args = ((record as { args?: string[] }).args ?? []).map(String)
		const before = (record as { skillCallsBefore?: unknown }).skillCallsBefore
		return {
			skill,
			shape: args[0],
			text: args.join(' '),
			index,
			...(typeof before === 'number' ? { skillCallsBefore: before } : {}),
		}
	})
}

/** The eval runner's skill calls, in order, each as `<skill> <args>`, from its `skill-calls.jsonl`. */
export function readSkillCalls(dir: string): string[] {
	return lines(join(dir, 'skill-calls.jsonl')).map((record) => {
		const { skill, args } = record as { skill?: unknown; args?: unknown }
		return `${String(skill ?? '').trim()} ${String(args ?? '')}`
	})
}

const usage =
	'usage: calls --skill <rules|runner>[,...] [--shape <subcommand>] [--contains <text>]... [--matches <regex>]... [--count N | --min N | --none] [--before-skill <regex>]'

/**
 * Checks a run's calls against flags. The calls of the `--skill` logs that have the `--shape`, every `--contains` text,
 * and every `--matches` pattern are the matching ones: there must be at least one, or exactly `--count N`, or at least
 * `--min N`, or none with `--none`. With `--before-skill <regex>`, the first matching call must also come before every skill
 * call of the eval runner's log whose `<skill> <args>` the pattern matches, as the shim's count of the skill calls logged
 * before it shows.
 */
export function checkCalls(argv: string[], dir: string): { ok: boolean; message: string } {
	const { flags, rest } = parse(argv, bare)
	if (rest.length > 0) throw new UsageError(`unexpected argument ${rest[0]}\n${usage}`)
	const unknown = [...flags.keys()].find((name) => !known.includes(name))
	if (unknown !== undefined) throw new UsageError(`unknown flag --${unknown}\n${usage}`)
	const skills = one(flags, 'skill').split(',')
	const shape = flags.get('shape')?.[0]
	const contains = flags.get('contains') ?? []
	const matches = (flags.get('matches') ?? []).map((pattern) => new RegExp(pattern))
	const none = flags.has('none')
	const countText = flags.get('count')?.[0]
	if (none && countText !== undefined) throw new UsageError('--none and --count exclude each other')
	if (countText !== undefined && !/^\d+$/.test(countText)) throw new UsageError('--count needs a number')
	const minText = flags.get('min')?.[0]
	if (minText !== undefined && !/^\d+$/.test(minText)) throw new UsageError('--min needs a number')
	if (minText !== undefined && (none || countText !== undefined))
		throw new UsageError('--min excludes --none and --count')
	const beforeText = flags.get('before-skill')?.[0]
	if (beforeText !== undefined && none) throw new UsageError('--before-skill excludes --none')
	const before = beforeText === undefined ? undefined : new RegExp(beforeText)

	const all = skills.flatMap((skill) => readCalls(dir, skill))
	const found = all.filter(
		(call) =>
			(shape === undefined || call.shape === shape) &&
			contains.every((text) => call.text.includes(text)) &&
			matches.every((pattern) => pattern.test(call.text)),
	)
	const counted = none
		? found.length === 0
		: countText !== undefined
			? found.length === Number(countText)
			: found.length >= Number(minText ?? 1)
	// `found` is in `--skill` order, so the earliest call across the logs is the one with the lowest count.
	const first = [...found].sort((a, b) => (a.skillCallsBefore ?? 0) - (b.skillCallsBefore ?? 0))[0]
	const order = before && first ? orderOf(first, before, readSkillCalls(dir)) : undefined
	const ok = counted && (order === undefined || order.ok)
	const wanted = none
		? 'no matching call'
		: countText !== undefined
			? `exactly ${countText} matching call(s)`
			: `at least ${minText ?? 1} matching call(s)`
	const seen = all.map((call) => `  ${call.skill} ${call.shape ?? '-'}: ${call.text.slice(0, 160)}`).join('\n')
	if (counted && order && !order.ok) return { ok, message: `calls: ${order.message}` }
	return {
		ok,
		message: ok
			? `calls: ok, ${found.length} matching call(s)`
			: `calls: wanted ${wanted}, found ${found.length} of the ${all.length} call(s) of ${skills.join(', ')}${seen ? `:\n${seen}` : ''}`,
	}
}

/** Whether `call` came before the first skill call that `pattern` matches, by the count the shim logged with it. */
function orderOf(call: Call, pattern: RegExp, skillCalls: string[]): { ok: boolean; message: string } {
	if (call.skillCallsBefore === undefined)
		return { ok: false, message: `the ${call.skill} call "${call.text}" carries no skill-call count to order it by` }
	const later = skillCalls.findIndex((text) => pattern.test(text))
	if (later < 0 || later >= call.skillCallsBefore) return { ok: true, message: '' }
	return {
		ok: false,
		message: `skill call ${later + 1} (${skillCalls[later]?.slice(0, 160)}) matches /${pattern.source}/ and came before the first matching ${call.skill} call "${call.text}", made after ${call.skillCallsBefore} skill call(s)`,
	}
}
