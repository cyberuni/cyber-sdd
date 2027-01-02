// What each `rules.mjs` command takes, and the refusal of an argument it does not (arguments.spec.md): the usage lines,
// which are also the list of the flags, and the most words. `rules.ts` asks here once, before any command runs.
import { FIELDS } from '../spec/statement.js'
import { UsageError } from './cli.js'
import type { Subcommand } from './rules.js'

/**
 * What each command takes: the text a usage error prints, so a caller sees every input at once, and the one place that
 * says which flags and how many words a call may hold (`takes`). A line whose second word is plain, as `entry add`, is the
 * form of the command that begins with that word.
 */
export const USAGE: Record<Subcommand, string[]> = {
	'roll-up': ['roll-up [--thin] <verdict>...'],
	gate: [
		'gate --file <name>.verdicts.md --script pass|fail --base <rev|none> [--criterion <ID>]... [--unjudged <changed piece>]... [--end-tdd]',
		'gate [--script pass|fail] [--row <standing>:<run>]... [--spec <spec folder>]... [--end-tdd] [<verdict>]...',
	],
	hash: ['hash --input <path>...'],
	stale: [
		"stale --recorded <the row's Inputs cell>",
		'stale --commit <commit of a row with no Inputs cell>',
		'stale --file <record> --marks',
		'stale --file <record> --criterion <ID>',
		'stale --file <record> --ready --spec <spec>',
	],
	'already-failing': ['already-failing --base <verdict|none> --touched yes|no'],
	flaky: ['flaky [--result pass|fail]...'],
	next: ['next --standing <verdict|none> --run <verdict>'],
	verdict: [
		'verdict --kind test|eval --run pass|fail|error|none [--rerun pass|fail]... [--base <verdict|none>] [--touched yes|no]',
	],
	'known-issues': ['known-issues <record file or folder>...'],
	compare: ['compare <record before> <record after>', 'compare <record> --before <rev>'],
	leftovers: ['leftovers <feature> [--file <removed path>]... [--in <spec,code,test,document,realization,verdict>]'],
	revisions: ['revisions --criterion <ID> --check <failing check> [--feature <name>] [--kind test|judge]'],
	rounds: ['rounds --file <record> --spec <spec>'],
	hold: ['hold <path>#<ID>|<ID> [--approved-by <where it said so>] [--root <dir>]'],
	held: ['held <spec folder>...'],
	release: ['release <spec file or folder>#<ID> --to <path>#<ID>|<ID> [--root <dir>]'],
	changes: ['changes <feature> [--since <rev>]'],
	edits: [
		'edits <feature> [--file <code file its specs do not name>]... [--edit <commit of the edit in hand>]...',
		'edits <feature> --compared',
	],
	questions: ['questions <feature>'],
	workflows: ['workflows <set>... [--skills <dir>]'],
	'seal-tests': ['seal-tests <feature> <file>... [--root <dir>]'],
	'check-seal': ['check-seal <feature> [--seal <commit>] [--root <dir>]'],
	tdd: [
		'tdd start <feature> [--root <dir>]',
		'tdd step <feature> --phase red|green|refactor|kept [--name <criterion ID>] [--file <test file>]... [--stub <file>]... [--add <new file>]... [--leave <file>]... [--reason <why>] [--root <dir>]',
		'tdd check <feature> [--root <dir>]',
		'tdd end <feature> [--root <dir>]',
	],
	'save-facts': ['save-facts <feature> [--branch <name>]'],
	'sdd-check': ['sdd-check [<feature>] [--root <dir>]'],
	'sdd-status': ['sdd-status [<feature>] [--root <dir>]'],
	uncovered: ['uncovered <code spec> --base <rev|none>'],
	'split-findings': ['split-findings --now <file> --base <file|none>'],
	record: [
		'record round --file <record> --spec <spec> --judge <model> [--case <finding>]... [--data-case <finding>]... [--fault <finding>]... [--unmet <finding>]... [--inside <finding>]... [--wording <finding>]..., a finding as "<ID of each statement it is on>|none: <text>", after "<Q>: " when it waits under that question',
		'record round --file <record> --spec <spec> --judge <model> --none',
		'record round --file <record> --spec <spec> --assumption <text> --showed <text>',
		'record round --file <record> --spec <spec> --stands <number in left> --why <text> [--approved-by <where the Council said so>]',
		'record round --file <record> --spec <spec> --council <where it said so> --as <answers|more-rounds|direction>',
		'record reader --file <record> --spec <spec> --reader <model>',
		'record ready --file <record> --spec <spec> [--sections <title>,...] [--statements <ID>,...] [--kind child|standalone] --judge <model> [--accepted-by <where it said so> [--left <Q>,...]]',
		'record code --file <record> --criterion <ID> --case <test or eval case> --verdict <verdict> [--judge <model>] [--unsettled <text>] [--reason <text>] [--recheck <what you found>] --input <path>...',
		'record project --file <record> --criterion <ID> --verdict <verdict> --judged <what> [--reason <text>] --input <path>...',
		'record thin --file <record> --criterion <ID> --found <text> --input <path>...',
		'record thin --remove --file <record> --criterion <ID>',
	],
	ready: ['ready <spec> [--sections <title>,...] [--statements <ID>,...] [--kind child|standalone]'],
	check: [
		'check <spec path> [--kind child|standalone] [--ready] [--review-since <rev>] [--split <commit>] [--tests <path>]...',
	],
	'check-spec': ['check-spec [--part <spec file or folder>]... [<root>]'],
	create: [
		'create <spec file> --section <heading> (--prefix <P> | --id <ID>) --state <s> --text <t> [--from <item>]... [--serves <item>]... [--decided-by <item>]... [--why <r>] [--record <p>] [--edge <line with {id}>] [--actor <A<n>>]... [--trigger <t>] [--entry-node <t>] [--entry-points <t>] [--inputs <t>] [--success <t>] [--extensions <t>] [--entry <key>=<url>]... [--root <dir>]',
	],
	read: ['read <path>#<ID>|<ID>|<path>:<line>|"<path>#<UC ID> <Field>" [--root <dir>]'],
	update: [
		'update <path>#<ID>|<ID>|<path>:<line>|"<path>#<UC ID> <Field>"|<spec file> [--text <t> | --replace <passage> --with <t>] [--state <s>] [--why <r> | --remove-why] [--edge <line with {id}>] [--add-from <item>]... [--remove-from <item>]... [--add-serves <item>]... [--remove-serves <item>]... [--add-decided-by <item>]... [--remove-decided-by <item>]... [--still-true <file>#<ID of a settled statement it rests on>]... [--entry <key>=<url>]... [--record <p>] [--root <dir>]',
		'update --batch <file.json of changes, each {statement, text, replace, with, state, why, removeWhy, edge, record, addFrom, removeFrom, addServes, removeServes, addDecidedBy, removeDecidedBy, stillTrue, entries: [{key, url}]}> [--root <dir>]',
	],
	compact: ['compact <path>#<ID>|<ID> --record <paragraph> [--root <dir>]'],
	remove: [
		'remove <path>#<ID>|<ID> (--successor <path>#<ID>|<ID>|none [--reason <text>] [--unneeded <the words of a finding that say no goal needs it>] | --keep) [--decided-by <item>]... [--record <p>] [--root <dir>]',
	],
	renumber: ['renumber <path>#<ID>|<ID> <new ID> [--root <dir>]'],
	project: ['project [<name>]'],
	'create-spec': [
		'create-spec project [<name>] [--parent <spec file or folder>] --title <t> --outcome <s> [--state <s>] [--from <item>]... [--skill <s>] [--root <dir>]',
		'create-spec realization <spec file or folder> [--root <dir>]',
		'create-spec code <path>.spec.md --title <t> [--implements <path>|<key>=<path>]... [--root <dir>]',
	],
	'write-section': ['write-section <spec file or spec folder> --section <heading> --text <t> [--root <dir>]'],
	'move-section': ['move-section <spec file or folder> <R<n>> [--before <R<m>>] [--root <dir>]'],
	entry: [
		'entry add <spec file> implements|imports <path or URL> [--key <key>] [--root <dir>]',
		'entry remove <spec file> <key> [--root <dir>]',
		'entry rekey <spec file> <key> <new key> [--root <dir>]',
		'entry move <spec file> <key> [--root <dir>]',
	],
	move: ['move <spec file or spec folder> <new path> [--root <dir>]'],
	'move-statement': [
		'move-statement <path>#<ID>|<ID> <destination spec file or spec folder> [--section <heading>] [--root <dir>]',
	],
	'remove-spec': ['remove-spec <spec file or spec folder> (--reason <text> | --keep) [--record <p>] [--root <dir>]'],
	format: ['format [<spec file or folder>]... [--root <dir>]'],
	'verify-urls': ['verify-urls [<spec file or folder>]... [--root <dir>]'],
	lint: ['lint <file>'],
	statement: ['statement "<statement line>" ["<annotation line>"]'],
	'next-id': ['next-id <file> <prefix>'],
	repair: [
		'repair --a <state> [--a-date <d>] --b <state> [--b-date <d>] [--evidence a|b|both|none] [--from-code a|b] [--above-old yes|no --above-new yes|no]',
	],
	conservative: ['conservative <spec before> <spec after>', 'conservative <spec> --before <rev>'],
	deprecate: ['deprecate <spec> [--replaced-by <feature>]'],
	facts: ['facts <spec path>'],
	config: ['config get <key>', 'config set <key> <value> [--user]'],
}

/** The most words, the arguments that are neither a flag nor its value, that a command or one form of it takes; a command left out takes any number or none it reads, and says itself which. */
const WORDS: Record<string, number> = {
	record: 1,
	check: 1,
	'check-spec': 1,
	create: 1,
	read: 1,
	update: 1,
	compact: 1,
	remove: 1,
	hold: 1,
	release: 1,
	renumber: 2,
	'create-spec': 2,
	move: 2,
	'move-statement': 2,
	'write-section': 1,
	'sdd-check': 1,
	'sdd-status': 1,
	'move-section': 2,
	'remove-spec': 1,
	'next-id': 2,
	deprecate: 1,
	'config get': 2,
	'config set': 3,
}

/** The commands whose one statement may be a use case's field. */
const NAMES_FIELD = ['read', 'update']

/**
 * Refuses an argument the command does not take, before the command runs, so nothing is written on a call that was read
 * only in part (arguments.spec.md). The flags are those of its usage lines, of the form its first word names when it has forms.
 */
export function takes(cmd: Subcommand, args: string[]): void {
	const lines = USAGE[cmd].filter((u) => {
		const second = u.split(' ')[1] ?? ''
		return !/^[a-z]+$/.test(second) || !USAGE[cmd].some((x) => x.split(' ')[1] === args[0]) || second === args[0]
	})
	/** Each flag with whether a value follows it. */
	const known = new Map<string, boolean>()
	for (const u of lines)
		for (const m of u.matchAll(/--([a-z][a-z-]*)( (?![-[(|])\S)?/g)) known.set(m[1] as string, m[2] !== undefined)
	const words: string[] = []
	for (let i = 0; i < args.length; i++) {
		const a = args[i] as string
		if (!a.startsWith('--')) {
			words.push(a)
			continue
		}
		const valued = known.get(a.slice(2))
		if (valued === undefined) throw new UsageError(`${cmd} takes no ${a}, so nothing was done`)
		if (valued) i++
	}
	const most = WORDS[`${cmd} ${args[0]}`] ?? WORDS[cmd]
	if (most === undefined || words.length <= most) return
	const extra = words.slice(most).join(' ')
	const field = FIELDS.find((f) => f.toLowerCase() === extra.toLowerCase())
	if (field !== undefined && NAMES_FIELD.includes(cmd) && /(^|#)UC\d+$/.test(words[0] as string))
		throw new UsageError(
			`${extra} is a field of the use case, and is part of its address: name it as "${words[0]} ${field}", one quoted argument; nothing was done`,
		)
	throw new UsageError(`${cmd} takes no "${extra}" after ${words.slice(0, most).join(' ')}, so nothing was done`)
}
