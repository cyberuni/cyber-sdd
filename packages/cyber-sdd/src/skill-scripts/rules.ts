// The deterministic verdict rules (parent spec R184) as a CLI. It parses arguments and prints JSON; the rules are in src/verdicts/.
// This is the one shared source (R201): the table of subcommands. Each skill's own entry, src/skill-scripts/rules/<skill>.ts,
// serves only the subcommands its skill text calls (R202); any other is the usual usage error.
// Usage, with USAGE in arguments.ts for the arguments of a command given here by name alone: rules.mjs check (src/spec/folder-check.spec.md)
//   | check-spec [--part <spec file or folder>]... [<root>] (src/spec/project.spec.md, root.spec.md) | create (create.spec.md) | read (show.spec.md) | update (statement-update.spec.md) | compact (compact.spec.md) | remove (statement-remove.spec.md) | renumber (statement-renumber.spec.md) | create-spec project | create-spec code (spec-create.spec.md) | entry add | entry remove | entry rekey | entry move (spec-entry.spec.md) | move (spec-move.spec.md) | move-statement (statement-move.spec.md) | remove-spec (spec-remove.spec.md) | format (spec-format.spec.md) | verify-urls [<spec file or folder>]... [--root <dir>] (spec-urls.spec.md) | lint <file> | statement "<line>" ["<annotation>"] (statement.spec.md) | next-id (ids.spec.md) | repair --a <state> [--a-date <d>] --b <state> [--b-date <d>] [--evidence a|b|both|none] [--from-code a|b] (repair.spec.md)
//   | conservative <before spec> <after spec> | conservative <spec> --before <rev> (conservative.spec.md)
//   | deprecate <spec path> [--replaced-by <feature>] (deprecate.spec.md) | facts <spec path> (facts.spec.md)
//   | record code|project|thin --file <path> --criterion <id> ... (record.spec.md) | roll-up [--thin] <verdict>... | gate --file <record> --script pass|fail --base <rev|none> [--criterion <ID>]... [--unjudged <piece>]... (gate-record.spec.md) | gate [--script pass|fail] [--row <standing>:<run>]... <verdict>... | hash --input <path>...
//   | stale --recorded <the row's Inputs cell> | stale --file <record> --marks | stale --file <record> --criterion <id> | stale --file <record> --ready --spec <spec> (read.spec.md)
//   | ready <spec> [--sections <title>,<title>...] [--statements <ID>,...] [--kind child|standalone] (src/spec/ready.spec.md) | record ready --file <record> --spec <spec> [--sections ...] --judge <model> [--accepted-by <where> [--left <Q>,...]]
//   | rounds --file <record> --spec <spec> | record reader --file <record> --spec <spec> --reader <model> | record round --file <record> --spec <spec> --judge <model> (--case|--data-case|--fault|--unmet|--inside|--wording <text>... | --none) | --assumption <a> --showed <s> | --stands <n> --why <w> [--approved-by <where>] | --council <where> --as answers|more-rounds|direction (src/verdicts/rounds.spec.md)
//   | held <spec folder>... | hold <path>#<ID>|<ID> [--approved-by <where>] | release <spec>#<ID> --to <path>#<ID>|<ID> (src/verdicts/held.spec.md)
//   | uncovered <code spec> --base <rev|none> (src/edges/criterion-coverage.spec.md)
//   | split-findings --now <file> --base <file|none> (src/verdicts/base-findings.spec.md)
//   | already-failing --base <verdict|none> --touched <yes|no> | flaky --result pass|fail ...
//   | leftovers <feature> [--file <removed path>]... [--in spec,code,test,document,realization,verdict] (delete/leftovers.spec.md)
//   | revisions --criterion <ID> --check "<failing check>" [--feature <name>] [--kind test|judge] (src/implement/revisions.spec.md)
//   | edits <feature> [--file <path>]... [--edit <commit>]... | edits <feature> --compared (src/implement/edits.spec.md) | questions <feature> (src/implement/questions.spec.md) | changes <feature> [--since <rev>] (src/sdd/changes.spec.md) | save-facts <feature> [--branch <name>] (src/sdd/save-facts.spec.md)
//   | workflows <set>... [--skills <dir>] (src/workflows/lookup.spec.md)
//   | sdd-check [<feature>] | sdd-status [<feature>] (src/sdd/report.spec.md)
//   | seal-tests <feature> <file>... | check-seal <feature> --seal <commit> [--root <dir>] (src/seal/seal.spec.md)
//   | tdd start|step|check|end <feature> [--phase <p>] [--name <ID>] [--file <f>]... [--stub <f>]... [--add <f>]... [--leave <f>]... [--reason <why>] (src/tdd/cycle.spec.md)
//   | next --standing <verdict|none> --run <verdict> | config get <key> | config set <key> <value> [--user]
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { findLeftovers, KINDS, type Kind } from '../delete/leftovers.js'
import { uncoveredCriteria } from '../edges/criterion-coverage.js'
import { edits, markCompared } from '../implement/edits.js'
import { questions } from '../implement/questions.js'
import { revisions } from '../implement/revisions.js'
import { changes } from '../sdd/changes.js'
import { checkReport, statusReport } from '../sdd/report.js'
import { saveFacts, specKnownIssues } from '../sdd/save-facts.js'
import { brokenSeals, checkSeal, seal } from '../seal/seal.js'
import { readChanges } from '../spec/changes-file.js'
import { compactEntry } from '../spec/compact.js'
import { conservativeOf, NEXT_REVIEW } from '../spec/conservative.js'
import { createStatement } from '../spec/create.js'
import { deprecate } from '../spec/deprecate.js'
import type { RecordName } from '../spec/entries.js'
import { facts } from '../spec/facts.js'
import { checkFolder, NEXT_JUDGE } from '../spec/folder-check.js'
import { nextId } from '../spec/ids.js'
import { specFile } from '../spec/markdown.js'
import { checkProject } from '../spec/project.js'
import { writeSection } from '../spec/prose.js'
import { readiness } from '../spec/ready.js'
import { type Evidence, parseSide, repair } from '../spec/repair.js'
import { defaultRoot, projectPlaces, unusableFolder } from '../spec/root.js'
import { moveSection } from '../spec/section-move.js'
import { showStatement } from '../spec/show.js'
import { createCodeSpec, createProjectSpec, createRealization } from '../spec/spec-create.js'
import { changeEntry, type EntryChange } from '../spec/spec-entry.js'
import { formatLists } from '../spec/spec-format.js'
import { moveSpec } from '../spec/spec-move.js'
import { removeSpec } from '../spec/spec-remove.js'
import { verifyUrls } from '../spec/spec-urls.js'
import { isAnnotationLine, isFieldLine, isStatementLine, lint, parseStatement } from '../spec/statement.js'
import { moveStatement } from '../spec/statement-move.js'
import { removeStatement } from '../spec/statement-remove.js'
import { renumberStatement } from '../spec/statement-renumber.js'
import { updateStatement, updateStatements } from '../spec/statement-update.js'
import { brokenCycles, check as checkCycle, closeCycles, end, PHASES, type Phase, start, step } from '../tdd/cycle.js'
import { readFindings, splitFindings } from '../verdicts/base-findings.js'
import { type CheckBase, type CheckKind, type CheckRun, checkVerdict, isCheckBase, NEXT } from '../verdicts/check.js'
import { compareFiles } from '../verdicts/compare.js'
import { type ConfigLocation, flakyReruns, getConfig, isKey, setConfig } from '../verdicts/config.js'
import { type Finding, LABELS } from '../verdicts/findings.js'
import { gateRecord, Undecidable } from '../verdicts/gate-record.js'
import { formatInputs, hashInputs, parseInputs, staleness } from '../verdicts/hash.js'
import { holdStatement, releaseHeld, waiting } from '../verdicts/held.js'
import { pathsFrom } from '../verdicts/paths.js'
import { knownIssues, markStaleness, readinessStaleness, verdictRowStaleness } from '../verdicts/read.js'
import { moveBaseline, recordReader, requireReader } from '../verdicts/reader.js'
import { namesJudge, writeRow } from '../verdicts/record.js'
import { COUNCIL_WORDS, hasStopped, judgeCell, type RoundEntry, recordRound, rounds } from '../verdicts/rounds.js'
import { recordRow } from '../verdicts/settle.js'
import {
	alreadyFailing,
	type BaseVerdict,
	decideGate,
	flakyRerun,
	type GateRow,
	isVerdict,
	namedVerdict,
	nextVerdict,
	rollUp,
	type Verdict,
} from '../verdicts/verdicts.js'
import { lookup, readDeclarations } from '../workflows/lookup.js'
import { takes, USAGE } from './arguments.js'
import { Failed, one, parse, UsageError } from './cli.js'
import { reportOldSettings } from './old-settings.js'

/** The project a command works on when the caller names none: the package that holds `.agents/spec/` (root.spec.md). */
function projectRoot(from: string): string {
	const found = defaultRoot(from)
	if (!found.ok) throw new UsageError(found.why)
	return found.root
}

/** The project a statement named by a path is in; none for a bare ID, which names no folder. */
function statementFolder(name: string): string | undefined {
	const hash = name.lastIndexOf('#')
	if (hash > 0) return dirname(resolve(name.slice(0, hash)))
	return /[/.~]/.test(name) ? dirname(resolve(name)) : undefined
}

/** `update --batch <file>`: every change of the file in one write, or none (statement-update.spec.md E45, E46). */
function updateBatch(flags: Map<string, string[]>, rest: string[]): unknown {
	const beside = [...flags.keys()].filter((f) => f !== 'batch' && f !== 'root').map((f) => `--${f}`)
	if (rest.length > 0 || beside.length > 0)
		throw new UsageError(
			`update --batch takes every change from its file, so ${[...rest, ...beside].join(', ')} is not given beside it; nothing was done`,
		)
	const changes = readChanges(resolve(one(flags, 'batch')))
	if (typeof changes === 'string') throw new UsageError(`${changes}; nothing was done`)
	let root = flags.has('root') ? resolve(one(flags, 'root')) : undefined
	if (root === undefined) {
		const roots = [
			...new Set(
				changes.flatMap((c) => {
					const folder = statementFolder(c.statement)
					return folder === undefined ? [] : [projectRoot(folder)]
				}),
			),
		]
		if (roots.length > 1)
			throw new UsageError(
				`the changes name statements of ${roots.length} projects, ${roots.join(' and ')}, and one call writes one project, so nothing was done`,
			)
		root = roots[0] ?? projectRoot(process.cwd())
	}
	const result = guard(() => updateStatements(root, changes))
	if (!result.updated) throw new Failed(result)
	return result
}

/** A gate does not pass while a standing seal of judged tests is broken (seal.spec.md E9), whatever the verdicts say. */
function sealed<T extends { passes: boolean }>(root: string, decision: T, from?: string, close = false) {
	const broken = brokenSeals(root)
	// cycle.spec.md E15, E16: nor while a TDD cycle does not replay, or, TDD being the default, none was run.
	const cycles = brokenCycles(root, { required: getConfig('mode', location()).value === 'tdd', base: from })
	// cycle.spec.md E19: a gate that passes ends the cycles it has just replayed, when asked to.
	const ended = close && decision.passes && broken.length === 0 && cycles.length === 0 ? closeCycles(root) : []
	return {
		...decision,
		...(broken.length === 0 ? {} : { passes: false, brokenSeals: broken }),
		...(cycles.length === 0 ? {} : { passes: false, brokenCycles: cycles }),
		...(ended.length === 0 ? {} : { endedCycles: ended }),
	}
}

/** A refusal that says what to do next, so no usage line follows it; it exits as a usage error does. */
class Refused extends UsageError {}

/** A failure of a rule's own code (a missing file, a bad name) is the caller's usage error. */
function guard<T>(run: () => T): T {
	try {
		return run()
	} catch (e) {
		throw new UsageError(e instanceof Error ? e.message : String(e))
	}
}

function verdict(v: string | undefined): Verdict {
	if (v === undefined || !isVerdict(v)) throw new UsageError(`unknown verdict: ${v ?? '(missing)'}`)
	return v
}

function base(v: string | undefined): BaseVerdict {
	return v === 'none' ? 'none' : verdict(v)
}

/** `--sections <title>,<title>`, repeatable: the `##` sections a change touched. */
function sectionsOf(flags: Map<string, string[]>): string[] | undefined {
	const all = (flags.get('sections') ?? []).flatMap((v) => v.split(',')).map((t) => t.trim())
	return all.length > 0 ? all.filter((t) => t !== '') : undefined
}

/** `--statements <ID>,<ID>`, repeatable: the statements a change added or reworded, and any they conflict with. */
function statementsOf(flags: Map<string, string[]>): string[] | undefined {
	const all = (flags.get('statements') ?? [])
		.flatMap((v) => v.split(','))
		.map((t) => t.trim())
		.filter(Boolean)
	return all.length > 0 ? all : undefined
}

/** The project's folder and the paths as a verdict command reads them (hash.spec.md E13 to E16). */
const paths = () => pathsFrom(process.cwd())

/** A spec as a readiness row reads it: its README.md as an absolute path, so the record's folder names it, not the current one (record.spec.md E29). */
function specPath(path: string): string {
	const { root, path: at } = paths()
	const found = resolve(root, at(path))
	return specFile(found) ?? found
}

/** The record and the spec of a review's rounds. */
function reviewed(flags: Map<string, string[]>) {
	const { root, record } = paths()
	return { root, cwd: process.cwd(), file: record(one(flags, 'file')), spec: specPath(one(flags, 'spec')) }
}

function kindOf(flags: Map<string, string[]>): 'child' | 'standalone' | undefined {
	const kind = flags.has('kind') ? one(flags, 'kind') : undefined
	if (kind !== undefined && kind !== 'child' && kind !== 'standalone')
		throw new UsageError('--kind is child or standalone')
	return kind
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

const RETHINK_COMMIT =
	'refused: commit the rethink first: git commit --allow-empty -m \'fix(<feature>): rethink <criterion> for "<failing check>"\' -m "Assumption: <what the fixes shared, in one sentence>" -m "Showed: <what a test of it showed>"'

/** The one thing a `record round` call writes (rounds.spec.md E2). */
function roundEntry(flags: Map<string, string[]>): RoundEntry {
	const optional = (name: string) => (flags.has(name) ? one(flags, name) : undefined)
	const findings: Finding[] = LABELS.flatMap((label) => (flags.get(label) ?? []).map((text) => ({ text, label })))
	const [assumption, showed, stands, why, approvedBy, council, as] = [
		'assumption',
		'showed',
		'stands',
		'why',
		'approved-by',
		'council',
		'as',
	].map(optional)
	const given = [findings.length > 0, flags.has('none'), assumption ?? showed, stands ?? why, council ?? as]
	if (given.filter((v) => v !== undefined && v !== false).length !== 1)
		throw new Error(
			'record round takes one of these: each finding by its label (--case, --data-case, --fault, --unmet, --inside, --wording) or --none; --assumption with --showed; --stands with --why; or --council with --as',
		)
	if (findings.length > 0 || flags.has('none')) return { findings, judge: one(flags, 'judge') }
	if (stands !== undefined || why !== undefined)
		return { stands: Number(one(flags, 'stands')), why: why ?? '', approvedBy }
	if (council !== undefined || as !== undefined) {
		const word = COUNCIL_WORDS.find((w) => w === as)
		if (word === undefined) throw new Error(`--as says what the Council gave: ${COUNCIL_WORDS.join(', ')}`)
		return { council: council ?? '', as: word }
	}
	return { assumption: assumption ?? '', showed: showed ?? '' }
}

export type Args = string[]
export const commands = {
	'roll-up': (args: Args) => {
		const { flags, rest } = parse(args, ['thin'])
		return rollUp(rest.map(verdict), flags.has('thin'))
	},
	gate: (args: Args) => {
		const { flags, rest } = parse(args, ['end-tdd'])
		const close = flags.has('end-tdd')
		const script = flags.has('script') ? one(flags, 'script') : undefined
		if (script !== undefined && script !== 'pass' && script !== 'fail') throw new UsageError('--script is pass or fail')
		if (flags.has('file')) {
			// gate-record.spec.md E15: the verdicts come from the record, so a call that also types one is refused.
			if (rest.length > 0 || flags.has('row'))
				throw new UsageError('gate --file reads the verdicts from the record, so it takes no verdict and no --row')
			if (script === undefined) throw new UsageError('--script is required once')
			const { root, record } = paths()
			const options = {
				root,
				file: record(one(flags, 'file')),
				scriptPassed: script === 'pass',
				base: one(flags, 'base'),
				criteria: flags.get('criterion'),
				unjudged: flags.get('unjudged'),
				script: process.argv[1] as string,
			}
			try {
				return sealed(root, gateRecord(options), options.base, close)
			} catch (e) {
				if (e instanceof Undecidable) throw new Refused(e.message)
				throw new UsageError(e instanceof Error ? e.message : String(e))
			}
		}
		const alone = ['base', 'criterion', 'unjudged'].find((f) => flags.has(f))
		if (alone !== undefined) throw new UsageError(`--${alone} goes with --file`)
		const rows = (flags.get('row') ?? []).map((r): GateRow => {
			const [standing, run, ...more] = r.split(':')
			if (more.length > 0 || run === undefined) throw new UsageError(`--row is <standing>:<run>, got ${r}`)
			return { standing: base(standing), run: verdict(run) }
		})
		// seal.spec.md E9: the project the call stands in, or else the current folder.
		const found = defaultRoot(process.cwd())
		const decision = decideGate({
			verdicts: rest.map((v) => verdict(namedVerdict(v))),
			rows: flags.has('row') ? rows : undefined,
			scriptPassed: script === undefined ? undefined : script === 'pass',
		})
		// held.spec.md E9: a statement no code spec holds yet is not met by any of the verdicts.
		const held = guard(() => waiting(flags.get('spec') ?? []))
		return sealed(
			found.ok ? found.root : process.cwd(),
			held.length === 0 ? decision : { ...decision, passes: decision.passes && !held.some((w) => w.blocks), held },
			undefined,
			close,
		)
	},
	hash: (args: Args) => {
		const { flags } = parse(args)
		const inputs = flags.get('input') ?? []
		if (inputs.length === 0) throw new UsageError('--input is required at least once')
		const { root, input } = paths()
		return { inputs: formatInputs(hashInputs(root, inputs.map(input))) }
	},
	stale: (args: Args) => {
		const { flags } = parse(args, ['marks', 'ready'])
		const { root, record } = paths()
		if (flags.has('file')) {
			const file = record(one(flags, 'file'))
			if (flags.has('ready')) {
				if (flags.has('marks') || flags.has('criterion'))
					throw new UsageError('stale --ready takes --spec, not --marks or --criterion')
				return guard(() => {
					const spec = specPath(one(flags, 'spec'))
					const read = readinessStaleness(root, file, spec)
					try {
						const issues = specKnownIssues(spec)
						const list =
							issues.length > 0 ? '; list each of knownIssues, with its reason, in the reply to the Council' : ''
						return { file, ...read, knownIssues: issues, next: `${read.next}${list}` }
					} catch (e) {
						// The readiness answer stands on its own, so a file that does not parse is told, not thrown (save-facts E10).
						const unread = e instanceof Error ? e.message : String(e)
						return {
							file,
							...read,
							knownIssuesUnread: unread,
							next: `${read.next}; the known issues were not read: ${unread}`,
						}
					}
				})
			}
			if (flags.has('marks') === flags.has('criterion')) {
				throw new UsageError('stale --file takes --marks, --criterion <id>, or --ready --spec <spec>')
			}
			return guard(() =>
				flags.has('marks')
					? { file, ...markStaleness(root, file) }
					: { file, ...verdictRowStaleness(root, file, one(flags, 'criterion')) },
			)
		}
		// A row that records only a commit, written before R196, has no hashes to compare: stale and unknown.
		const recorded = flags.has('recorded') ? one(flags, 'recorded') : ''
		if (recorded === '' && !flags.has('commit') && !flags.has('recorded')) {
			throw new UsageError("--recorded is required: the row's Inputs cell")
		}
		return staleness(root, parseInputs(recorded))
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
		const needed = flakyReruns(location())
		return flakyRerun(results, needed)
	},
	verdict: (args: Args) => {
		const { flags } = parse(args)
		const kind = one(flags, 'kind')
		if (kind !== 'test' && kind !== 'eval') throw new UsageError('--kind is test or eval')
		const run = one(flags, 'run')
		if (!['pass', 'fail', 'error', 'none'].includes(run)) throw new UsageError('--run is pass, fail, error, or none')
		const reruns = (flags.get('rerun') ?? []).map((r) => {
			if (r !== 'pass' && r !== 'fail') throw new UsageError(`--rerun is pass or fail, got ${r}`)
			return r === 'pass'
		})
		const baseFlag = flags.has('base') ? one(flags, 'base') : undefined
		if (baseFlag !== undefined && !isCheckBase(baseFlag)) throw new UsageError(`unknown base: ${baseFlag}`)
		const touched = flags.has('touched') ? one(flags, 'touched') : undefined
		if (touched !== undefined && touched !== 'yes' && touched !== 'no') throw new UsageError('--touched is yes or no')
		return guard(() => ({
			...checkVerdict({
				kind: kind as CheckKind,
				run: run as CheckRun,
				reruns,
				base: baseFlag as CheckBase | undefined,
				touched: touched === undefined ? undefined : touched === 'yes',
			}),
			next: NEXT,
		}))
	},
	'known-issues': (args: Args) => {
		if (args.length === 0) throw new UsageError('known-issues takes a record file or a folder, once or more')
		const { root, path } = paths()
		const found = guard(() => knownIssues(root, args.map(path)))
		return { count: found.length, knownIssues: found }
	},
	compare: (args: Args) => {
		const { flags, rest } = parse(args)
		const rev = flags.has('before') ? one(flags, 'before') : undefined
		if (rev !== undefined && rest.length !== 1) throw new UsageError('compare --before <rev> takes the one record')
		if (rev === undefined && rest.length !== 2) {
			throw new UsageError('compare takes the record before and after, or a record and --before <rev>')
		}
		const { root, atRoot, path } = paths()
		const files = atRoot ? rest : rest.map((f) => resolve(root, path(f)))
		const after = files[rev === undefined ? 1 : 0] as string
		return guard(() => compareFiles({ before: files[0], after, rev, root }))
	},
	leftovers: (args: Args) => {
		const { flags, rest } = parse(args)
		const [feature] = rest
		if (feature === undefined || rest.length !== 1) throw new UsageError('leftovers takes the deleted feature')
		const kinds = flags.has('in') ? one(flags, 'in').split(',') : [...KINDS]
		const unknown = kinds.filter((k) => !(KINDS as readonly string[]).includes(k))
		if (unknown.length > 0) throw new UsageError(`--in names kinds from ${KINDS.join(', ')}, not ${unknown.join(', ')}`)
		const { root, path } = paths()
		const removed = (flags.get('file') ?? []).map(path)
		const result = guard(() => findLeftovers(root, feature, removed, kinds as Kind[]))
		if (!result.clean) throw new Failed(result)
		return result
	},
	revisions: (args: Args) => {
		const { flags } = parse(args)
		const feature = flags.has('feature') ? one(flags, 'feature') : undefined
		const kind = flags.has('kind') ? one(flags, 'kind') : 'test'
		if (kind !== 'test' && kind !== 'judge') throw new UsageError('--kind is test or judge')
		const result = guard(() =>
			revisions(paths().root, { criterion: one(flags, 'criterion'), check: one(flags, 'check'), feature, kind }),
		)
		// revisions.spec.md E6: the third revision waits for the rethink.
		if (result.rethinkDue) throw new Failed({ ...result, next: RETHINK_COMMIT })
		return result
	},
	rounds: (args: Args) => {
		const { flags } = parse(args)
		const target = reviewed(flags)
		const result = guard(() => rounds(target))
		// rounds.spec.md E4, E9: the next round waits for the rethink, or for a fix.
		if (result.next.startsWith('refused')) throw new Failed(result)
		return result
	},
	hold: (args: Args) => {
		const { flags, rest } = parse(args)
		const [statement] = rest
		if (statement === undefined || rest.length !== 1) throw new UsageError('hold takes one statement')
		const root = flags.has('root') ? resolve(one(flags, 'root')) : projectRoot(process.cwd())
		const approvedBy = flags.has('approved-by') ? one(flags, 'approved-by') : undefined
		const result = guard(() => holdStatement(root, { statement, approvedBy }))
		if (!result.done) throw new Failed(result)
		return result
	},
	held: (args: Args) => {
		const { rest } = parse(args)
		if (rest.length === 0) throw new UsageError('held takes one or more spec folders')
		const specs = guard(() => waiting(rest))
		const result = { specs }
		// held.spec.md E8: fails while a statement waits, so a hand-off cannot call itself done over one.
		if (specs.some((w) => w.blocks)) throw new Failed(result)
		return result
	},
	release: (args: Args) => {
		const { flags, rest } = parse(args)
		const [held] = rest
		if (held === undefined || rest.length !== 1) throw new UsageError('release takes <spec>#<ID>')
		const root = flags.has('root') ? resolve(one(flags, 'root')) : projectRoot(process.cwd())
		const result = guard(() => releaseHeld(root, { held, to: one(flags, 'to') }))
		if (!result.done) throw new Failed(result)
		return result
	},
	changes: (args: Args) => {
		const { flags, rest } = parse(args)
		const [feature] = rest
		if (feature === undefined || rest.length !== 1) throw new UsageError('changes takes the feature')
		return guard(() => changes(paths().root, feature, flags.has('since') ? one(flags, 'since') : undefined))
	},
	edits: (args: Args) => {
		const { flags, rest } = parse(args, ['compared'])
		const [feature] = rest
		if (feature === undefined || rest.length !== 1) throw new UsageError('edits takes the feature')
		if (flags.has('compared') && (flags.has('file') || flags.has('edit')))
			throw new UsageError('edits takes --compared alone')
		return guard(() =>
			flags.has('compared')
				? markCompared(projectRoot(process.cwd()), feature)
				: edits(projectRoot(process.cwd()), feature, flags.get('file'), flags.get('edit')),
		)
	},
	questions: (args: Args) => {
		const { rest } = parse(args)
		const [feature] = rest
		if (feature === undefined || rest.length !== 1) throw new UsageError('questions takes the feature')
		return guard(() => questions(projectRoot(process.cwd()), feature))
	},
	workflows: (args: Args) => {
		const { flags, rest } = parse(args)
		if (rest.length === 0) throw new UsageError('workflows takes one or more sets, such as spec or code')
		// The plugin's skills folder: two levels above this script's own folder (skills/<skill>/scripts/rules.mjs).
		const skills = flags.has('skills')
			? resolve(one(flags, 'skills'))
			: resolve(dirname(fileURLToPath(import.meta.url)), '../..')
		const sets = guard(() => lookup(readDeclarations(skills), rest))
		const run = [...new Set(sets.flatMap((s) => s.workflows.map((w) => w.workflow)))]
		return { sets, run }
	},
	'seal-tests': (args: Args) => {
		const { flags, rest } = parse(args)
		const [feature, ...files] = rest
		if (feature === undefined) throw new UsageError('seal-tests takes the feature and the test files')
		const root = flags.has('root') ? resolve(one(flags, 'root')) : projectRoot(process.cwd())
		return guard(() => seal(root, feature, files))
	},
	'check-seal': (args: Args) => {
		const { flags, rest } = parse(args)
		const [feature] = rest
		if (feature === undefined || rest.length !== 1) throw new UsageError('check-seal takes the feature')
		const root = flags.has('root') ? resolve(one(flags, 'root')) : projectRoot(process.cwd())
		const result = guard(() => checkSeal(root, feature, flags.has('seal') ? one(flags, 'seal') : undefined))
		if (!result.intact) throw new Failed(result)
		return result
	},
	tdd: (args: Args) => {
		const { flags, rest } = parse(args)
		const [action, feature] = rest
		if (action === undefined || feature === undefined || rest.length !== 2) {
			throw new UsageError('tdd takes start, step, check, or end, and the feature')
		}
		const root = flags.has('root') ? resolve(one(flags, 'root')) : projectRoot(process.cwd())
		if (action === 'start') return guard(() => start(root, feature))
		if (action === 'step') {
			const phase = one(flags, 'phase')
			if (!(PHASES as readonly string[]).includes(phase)) throw new UsageError(`--phase is ${PHASES.join(', ')}`)
			const input = {
				phase: phase as Phase,
				name: flags.has('name') ? one(flags, 'name') : undefined,
				files: flags.get('file'),
				stubs: flags.get('stub'),
				add: flags.get('add'),
				leave: flags.get('leave'),
				reason: flags.has('reason') ? one(flags, 'reason') : undefined,
			}
			return guard(() => step(root, feature, input))
		}
		if (action !== 'check' && action !== 'end') throw new UsageError('tdd takes start, step, check, or end')
		const result = guard(() => (action === 'check' ? checkCycle(root, feature) : end(root, feature)))
		if (!result.passes) throw new Failed(result)
		return result
	},
	'save-facts': (args: Args) => {
		const { flags, rest } = parse(args)
		const [feature] = rest
		if (feature === undefined || rest.length !== 1) throw new UsageError('save-facts takes the feature')
		return guard(() => saveFacts(paths().root, feature, flags.has('branch') ? one(flags, 'branch') : undefined))
	},
	'sdd-check': (args: Args) => {
		const { flags, rest } = parse(args)
		const root = flags.has('root') ? resolve(one(flags, 'root')) : projectRoot(process.cwd())
		const report = guard(() => checkReport(root, rest[0]))
		if (report.result === 'fail') throw new Failed(report)
		return report
	},
	'sdd-status': (args: Args) => {
		const { flags, rest } = parse(args)
		const root = flags.has('root') ? resolve(one(flags, 'root')) : projectRoot(process.cwd())
		return guard(() => statusReport(root, rest[0]))
	},
	uncovered: (args: Args) => {
		const { flags, rest } = parse(args)
		const [spec] = rest
		if (spec === undefined || rest.length !== 1) throw new UsageError('uncovered takes one code spec')
		return guard(() => uncoveredCriteria(resolve(spec), one(flags, 'base')))
	},
	'split-findings': (args: Args) => {
		const { flags, rest } = parse(args)
		if (rest.length !== 0) throw new UsageError('split-findings takes --now and --base only')
		const base = one(flags, 'base')
		return guard(() =>
			splitFindings(
				readFindings(resolve(one(flags, 'now'))),
				base === 'none' ? undefined : readFindings(resolve(base)),
			),
		)
	},
	record: (args: Args) => {
		const { flags, rest } = parse(args, ['remove', 'none'])
		const kind = rest[0]
		const optional = (name: string) => (flags.has(name) ? one(flags, name) : undefined)
		if (kind === 'round') {
			const target = reviewed(flags)
			return guard(() => recordRound(target, roundEntry(flags)))
		}
		if (kind === 'reader') {
			const target = reviewed(flags)
			return guard(() => recordReader(target, one(flags, 'reader')))
		}
		if (kind !== 'code' && kind !== 'project' && kind !== 'thin' && kind !== 'ready') {
			throw new UsageError('record takes code, project, thin, ready, round, or reader')
		}
		const { root, atRoot, path, input, record, testCase, absent } = paths()
		if (kind === 'ready') {
			// ready.spec.md UC1, record.spec.md E26: only a passing check is recorded, and the script checks it itself.
			const file = record(one(flags, 'file'))
			const given = one(flags, 'spec')
			const spec = atRoot ? given : resolve(root, path(given))
			const sections = sectionsOf(flags)
			const judge = optional('judge')
			// record.spec.md E30: the pass of the spec judge is named by its model before anything is written.
			if (!namesJudge(judge)) throw new UsageError("record ready takes the spec judge's model as --judge")
			const statements = statementsOf(flags)
			const check = guard(() => readiness(spec, { sections, statements, kind: kindOf(flags) }))
			// The output names the spec from the project's folder, whichever folder the command ran in.
			const readFrom = atRoot ? check : { ...check, file: relative(root, check.file).split(sep).join('/') }
			if (!check.ready) throw new Failed({ recorded: false, ...readFrom })
			const by = optional('accepted-by')
			const left = (flags.get('left') ?? []).flatMap((v) => v.split(',')).map((q) => q.trim())
			if (by === undefined && left.length > 0) throw new UsageError('--left goes with --accepted-by')
			return guard(() => {
				const target = { root, file, spec: specPath(check.file) }
				// rounds.spec.md E7, E8: the review's last round, or the Council's word, lets the row be written.
				const cell = judgeCell(target, judge, check.keptOpen, by === undefined ? undefined : { by, left })
				// record.spec.md E46: once the review stopped, the Council's acceptance needs no reader run.
				if (by === undefined || !hasStopped(target)) requireReader(target)
				const written = writeRow({ root, file, kind, spec: target.spec, sections, statements, judge: cell })
				// record.spec.md E46: the accepted intent is the reader's baseline now.
				moveBaseline(target)
				return { readiness: readFrom, ...written }
			})
		}
		const inputs = flags.get('input')?.map(input)
		// record.spec.md E42: a row never rests on a file that is not there.
		const gone = absent(inputs ?? [])
		if (gone.length > 0) {
			throw new UsageError(
				`--input names no file or folder, from here or from ${root}: ${gone.join(', ')}; nothing was written`,
			)
		}
		const named = optional('case')
		try {
			return recordRow({
				root,
				file: record(one(flags, 'file')),
				kind,
				criterion: one(flags, 'criterion'),
				verdict: optional('verdict'),
				case: named === undefined ? undefined : testCase(named),
				judged: optional('judged'),
				judge: optional('judge'),
				unsettled: optional('unsettled'),
				reason: optional('reason'),
				recheck: optional('recheck'),
				found: optional('found'),
				inputs,
				remove: flags.has('remove'),
			})
		} catch (e) {
			throw new UsageError(e instanceof Error ? e.message : String(e))
		}
	},
	ready: (args: Args): unknown => {
		const { flags, rest } = parse(args)
		const path = rest[0]
		if (path === undefined || rest.length !== 1) throw new UsageError('ready takes a spec path')
		const result = guard(() =>
			readiness(path, { sections: sectionsOf(flags), statements: statementsOf(flags), kind: kindOf(flags) }),
		)
		if (!result.ready) throw new Failed(result)
		return result
	},
	check: (args: Args): unknown => {
		const { flags, rest } = parse(args, ['ready'])
		const path = rest[0]
		if (path === undefined) throw new UsageError('check takes a spec path')
		const kind = flags.has('kind') ? one(flags, 'kind') : undefined
		if (kind !== undefined && kind !== 'child' && kind !== 'standalone')
			throw new UsageError('--kind is child or standalone')
		const result = guard(() =>
			checkFolder(path, {
				kind,
				ready: flags.has('ready'),
				reviewSince: flags.has('review-since') ? one(flags, 'review-since') : undefined,
				split: flags.has('split') ? one(flags, 'split') : undefined,
				tests: flags.get('tests'),
			}),
		)
		if (!result.ok) throw new Failed(result)
		return result.file.endsWith('.spec.md') ? result : { ...result, next: NEXT_JUDGE }
	},
	'check-spec': (args: Args): unknown => {
		const { flags, rest } = parse(args)
		if (rest.length > 1)
			throw new UsageError('check-spec takes one project folder, and --part for each spec file or folder to report on')
		const result = guard(() =>
			checkProject(rest[0] ?? projectRoot(process.cwd()), {
				parts: flags.get('part'),
			}),
		)
		if (!result.valid) throw new Failed(result)
		return result
	},
	create: (args: Args): unknown => {
		const { flags, rest } = parse(args)
		const [spec] = rest
		if (spec === undefined || rest.length !== 1) throw new UsageError('create takes the spec file')
		const optional = (name: string) => (flags.has(name) ? one(flags, name) : undefined)
		const root = flags.has('root') ? resolve(one(flags, 'root')) : projectRoot(dirname(resolve(spec)))
		const entries = (flags.get('entry') ?? []).map((e) => {
			const eq = e.indexOf('=')
			if (eq <= 0) throw new UsageError(`--entry is <key>=<url>, got ${e}`)
			return { key: e.slice(0, eq), url: e.slice(eq + 1) }
		})
		const result = guard(() =>
			createStatement(root, {
				spec: resolve(spec),
				section: one(flags, 'section'),
				prefix: optional('prefix'),
				id: optional('id'),
				state: one(flags, 'state'),
				text: one(flags, 'text'),
				actors: flags.get('actor'),
				fields: {
					trigger: optional('trigger'),
					entryNode: optional('entry-node'),
					entryPoints: optional('entry-points'),
					inputs: optional('inputs'),
					success: optional('success'),
					extensions: optional('extensions'),
				},
				from: flags.get('from'),
				serves: flags.get('serves'),
				decidedBy: flags.get('decided-by'),
				why: optional('why'),
				record: optional('record'),
				edge: optional('edge'),
				entries,
			}),
		)
		if (!result.created) throw new Failed(result)
		return result
	},
	project: (args: Args) => {
		const { rest } = parse(args)
		if (rest.length > 1) throw new UsageError('project takes one project name, none for the current folder')
		return projectPlaces(process.cwd(), rest[0])
	},
	'create-spec': (args: Args): unknown => {
		const { flags, rest } = parse(args)
		const [kind, target] = rest
		if (kind === 'project') {
			if (rest.length > 2)
				throw new UsageError('create-spec project takes the feature name, none for the root project spec')
			const hint = flags.has('parent') ? resolve(one(flags, 'parent')) : process.cwd()
			// init R22: a folder named for a new spec is one of the current checkout.
			if (flags.has('root')) {
				const why = unusableFolder(one(flags, 'root'), process.cwd())
				if (why !== undefined) throw new UsageError(why)
			}
			const root = flags.has('root') ? resolve(one(flags, 'root')) : projectRoot(hint)
			const result = guard(() =>
				createProjectSpec(root, {
					...(target !== undefined ? { name: target } : {}),
					...(flags.has('parent') ? { parent: one(flags, 'parent') } : {}),
					title: one(flags, 'title'),
					outcome: one(flags, 'outcome'),
					...(flags.has('state') ? { state: one(flags, 'state') } : {}),
					...(flags.has('from') ? { from: flags.get('from') as string[] } : {}),
					...(flags.has('skill') ? { skill: one(flags, 'skill') } : {}),
				}),
			)
			if (!result.created) throw new Failed(result)
			return result
		}
		if (kind === 'code') {
			if (target === undefined || rest.length !== 2)
				throw new UsageError('create-spec code takes the path of the spec, ending .spec.md')
			const root = flags.has('root') ? resolve(one(flags, 'root')) : projectRoot(dirname(resolve(target)))
			// An entry is `<key>=<path>` when what precedes the first `=` has no `/`, `.`, or `~`, else a path alone (R467).
			const implemented = (flags.get('implements') ?? []).map((e) => {
				const eq = e.indexOf('=')
				return eq > 0 && !/[/.~]/.test(e.slice(0, eq)) ? { key: e.slice(0, eq), path: e.slice(eq + 1) } : { path: e }
			})
			const result = guard(() =>
				createCodeSpec(root, { path: target, title: one(flags, 'title'), implements: implemented }),
			)
			if (!result.created) throw new Failed(result)
			return result
		}
		if (kind === 'realization') {
			if (target === undefined || rest.length !== 2)
				throw new UsageError('create-spec realization takes the spec, its file or folder')
			const root = flags.has('root') ? resolve(one(flags, 'root')) : projectRoot(dirname(resolve(target)))
			const result = guard(() => createRealization(root, { spec: target }))
			if (!result.created) throw new Failed(result)
			return result
		}
		throw new UsageError(
			'create-spec takes project, code, or realization, as create-spec project <name>, create-spec code <path>, or create-spec realization <spec>',
		)
	},
	read: (args: Args): unknown => {
		const { flags, rest } = parse(args)
		const [name] = rest
		if (name === undefined || rest.length !== 1) throw new UsageError('read takes one statement, <path>#<ID> or an ID')
		const at = name.lastIndexOf('#')
		const hint = at > 0 ? dirname(resolve(name.slice(0, at))) : process.cwd()
		const root = flags.has('root') ? resolve(one(flags, 'root')) : projectRoot(hint)
		const result = guard(() => showStatement(root, name))
		if (!result.found) throw new Failed(result)
		return result
	},
	update: (args: Args): unknown => {
		const { flags, rest } = parse(args, ['remove-why'])
		if (flags.has('batch')) return updateBatch(flags, rest)
		const [name] = rest
		if (name === undefined || rest.length !== 1)
			throw new UsageError('update takes one statement, <path>#<ID> or an ID, or the spec file of an outcome sentence')
		const optional = (flag: string) => (flags.has(flag) ? one(flags, flag) : undefined)
		const hash = name.lastIndexOf('#')
		const hint =
			hash > 0 ? dirname(resolve(name.slice(0, hash))) : /[/.~]/.test(name) ? dirname(resolve(name)) : process.cwd()
		const root = flags.has('root') ? resolve(one(flags, 'root')) : projectRoot(hint)
		const entries = (flags.get('entry') ?? []).map((e) => {
			const eq = e.indexOf('=')
			if (eq <= 0) throw new UsageError(`--entry is <key>=<url>, got ${e}`)
			return { key: e.slice(0, eq), url: e.slice(eq + 1) }
		})
		const result = guard(() =>
			updateStatement(root, {
				statement: name,
				text: optional('text'),
				replace: optional('replace'),
				with: optional('with'),
				state: optional('state'),
				why: optional('why'),
				removeWhy: flags.has('remove-why'),
				edge: optional('edge'),
				addFrom: flags.get('add-from'),
				removeFrom: flags.get('remove-from'),
				addServes: flags.get('add-serves'),
				removeServes: flags.get('remove-serves'),
				addDecidedBy: flags.get('add-decided-by'),
				stillTrue: flags.get('still-true'),
				removeDecidedBy: flags.get('remove-decided-by'),
				entries,
				record: optional('record'),
			}),
		)
		if (!result.updated) throw new Failed(result)
		return result
	},
	compact: (args: Args): unknown => {
		const { flags, rest } = parse(args)
		const [name] = rest
		if (name === undefined || rest.length !== 1)
			throw new UsageError('compact takes one statement, <path>#<ID> or an ID')
		const hash = name.lastIndexOf('#')
		const hint = hash > 0 ? dirname(resolve(name.slice(0, hash))) : process.cwd()
		const root = flags.has('root') ? resolve(one(flags, 'root')) : projectRoot(hint)
		const result = guard(() => compactEntry(root, { statement: name, record: one(flags, 'record') }))
		if (!result.compacted) throw new Failed(result)
		return result
	},
	remove: (args: Args): unknown => {
		const { flags, rest } = parse(args, ['keep'])
		const [name] = rest
		if (name === undefined || rest.length !== 1)
			throw new UsageError('remove takes one statement, <path>#<ID> or an ID')
		const optional = (flag: string) => (flags.has(flag) ? one(flags, flag) : undefined)
		const hash = name.lastIndexOf('#')
		const hint = hash > 0 ? dirname(resolve(name.slice(0, hash))) : process.cwd()
		const root = flags.has('root') ? resolve(one(flags, 'root')) : projectRoot(hint)
		const result = guard(() =>
			removeStatement(root, {
				statement: name,
				successor: optional('successor'),
				reason: optional('reason'),
				unneeded: optional('unneeded'),
				keep: flags.has('keep'),
				record: optional('record'),
				decidedBy: flags.get('decided-by'),
			}),
		)
		if (!result.done) throw new Failed(result)
		return result
	},
	renumber: (args: Args): unknown => {
		const { flags, rest } = parse(args, [])
		const [name, newId] = rest
		if (name === undefined || newId === undefined || rest.length !== 2)
			throw new UsageError('renumber takes one statement, <path>#<ID> or an ID, and the new ID')
		const hash = name.lastIndexOf('#')
		const hint = hash > 0 ? dirname(resolve(name.slice(0, hash))) : process.cwd()
		const root = flags.has('root') ? resolve(one(flags, 'root')) : projectRoot(hint)
		const result = guard(() =>
			renumberStatement(root, {
				statement: name,
				newId,
			}),
		)
		if (!result.done) throw new Failed(result)
		return result
	},
	entry: (args: Args): unknown => {
		const { flags, rest } = parse(args, [])
		const [action, file, ...more] = rest
		const usage =
			'entry takes add <spec file> <record> <reference>, remove <spec file> <key>, rekey <spec file> <key> <new key>, or move <spec file> <key>'
		if (action === undefined || file === undefined) throw new UsageError(usage)
		const arity = { add: 2, remove: 1, rekey: 2, move: 1 } as const
		if (!(action in arity) || more.length !== arity[action as keyof typeof arity]) throw new UsageError(usage)
		const root = flags.has('root') ? resolve(one(flags, 'root')) : projectRoot(dirname(resolve(file)))
		const change: EntryChange =
			action === 'add'
				? {
						action: 'add',
						into: more[0] as RecordName,
						reference: more[1] as string,
						...(flags.has('key') ? { key: one(flags, 'key') } : {}),
					}
				: action === 'rekey'
					? { action: 'rekey', key: more[0] as string, newKey: more[1] as string }
					: { action: action as 'remove' | 'move', key: more[0] as string }
		const result = guard(() => changeEntry(root, { ...change, file }))
		if (!result.done) throw new Failed(result)
		return result
	},
	'write-section': (args: Args): unknown => {
		const { flags, rest } = parse(args, [])
		const [spec] = rest
		if (spec === undefined || rest.length !== 1) throw new UsageError('write-section takes one spec file')
		const root = flags.has('root') ? resolve(one(flags, 'root')) : projectRoot(dirname(resolve(spec)))
		const result = guard(() => writeSection(root, { spec, section: one(flags, 'section'), text: one(flags, 'text') }))
		if (!result.written) throw new Failed(result)
		return result
	},
	'move-section': (args: Args): unknown => {
		const { flags, rest } = parse(args, [])
		const [spec, criterion] = rest
		if (spec === undefined || criterion === undefined || rest.length !== 2)
			throw new UsageError('move-section takes a spec and the criterion whose section moves')
		const root = flags.has('root') ? resolve(one(flags, 'root')) : projectRoot(dirname(resolve(spec)))
		const result = guard(() =>
			moveSection(root, { spec, criterion, ...(flags.has('before') ? { before: one(flags, 'before') } : {}) }),
		)
		if (!result.moved) throw new Failed(result)
		return result
	},
	move: (args: Args): unknown => {
		const { flags, rest } = parse(args, [])
		const [from, to] = rest
		if (from === undefined || to === undefined || rest.length !== 2)
			throw new UsageError('move takes a spec file or a spec’s folder and its new path')
		const root = flags.has('root') ? resolve(one(flags, 'root')) : projectRoot(dirname(resolve(from)))
		const result = guard(() => moveSpec(root, { from, to }))
		if (!result.moved) throw new Failed(result)
		return result
	},
	'remove-spec': (args: Args): unknown => {
		const { flags, rest } = parse(args, ['keep'])
		const [file] = rest
		if (file === undefined || rest.length !== 1) throw new UsageError('remove-spec takes one spec file or spec folder')
		const root = flags.has('root') ? resolve(one(flags, 'root')) : projectRoot(dirname(resolve(file)))
		const result = guard(() =>
			removeSpec(root, {
				file,
				keep: flags.has('keep'),
				...(flags.has('reason') ? { reason: one(flags, 'reason') } : {}),
				...(flags.has('record') ? { record: one(flags, 'record') } : {}),
			}),
		)
		if (!result.done) throw new Failed(result)
		return result
	},
	format: (args: Args): unknown => {
		const { flags, rest } = parse(args, [])
		const root = flags.has('root')
			? resolve(one(flags, 'root'))
			: projectRoot(rest[0] ? dirname(resolve(rest[0])) : process.cwd())
		const result = guard(() => formatLists(root, { parts: rest }))
		if (!result.done) throw new Failed(result)
		return result
	},
	'verify-urls': async (args: Args): Promise<unknown> => {
		const { flags, rest } = parse(args, [])
		const root = flags.has('root')
			? resolve(one(flags, 'root'))
			: projectRoot(rest[0] ? dirname(resolve(rest[0])) : process.cwd())
		const result = await verifyUrls(root, { parts: rest })
		if (!result.done || !result.valid) throw new Failed(result)
		return result
	},
	'move-statement': (args: Args): unknown => {
		const { flags, rest } = parse(args, [])
		const [name, to] = rest
		if (name === undefined || to === undefined || rest.length !== 2)
			throw new UsageError(
				'move-statement takes one statement, <path>#<ID> or an ID, and the spec it moves to, by its path',
			)
		const hash = name.lastIndexOf('#')
		const hint = hash > 0 ? dirname(resolve(name.slice(0, hash))) : process.cwd()
		const root = flags.has('root') ? resolve(one(flags, 'root')) : projectRoot(hint)
		const result = guard(() =>
			moveStatement(root, {
				statement: name,
				to,
				...(flags.has('section') ? { section: one(flags, 'section') } : {}),
			}),
		)
		if (!result.moved) throw new Failed(result)
		return result
	},
	lint: (args: Args): unknown => {
		const file = args[0]
		if (file === undefined) throw new UsageError('lint takes a file')
		const result = guard(() => ({ file, ...lint(readFileSync(file, 'utf8')) }))
		if (result.malformed.length > 0) throw new Failed(result)
		return result
	},
	statement: (args: Args): unknown => {
		// The statement line and the annotation line under it, as one argument with a newline or as two (statement.spec.md UC1).
		const lines = args.flatMap((a) => a.split('\n')).filter((l) => l.trim() !== '')
		const head = lines[0]
		if (head === undefined || !(isStatementLine(head) || isFieldLine(head)))
			throw new UsageError(
				'statement takes a statement line, "- <ID> (<state>) <text>", and the annotation line under it, "  <!-- ail from: <sources>; ... -->"',
			)
		const last = lines.length > 1 && isAnnotationLine(`  ${(lines.at(-1) as string).trim()}`) ? lines.pop() : undefined
		const result = parseStatement(lines.map((l, i) => (i === 0 ? l.trimEnd() : l.trim())).join(' '), last?.trim())
		if (!result.ok) throw new Failed(result)
		return result
	},
	'next-id': (args: Args): unknown => {
		const { rest } = parse(args)
		const [file, prefix] = rest
		if (file === undefined || prefix === undefined) throw new UsageError('next-id takes a file and a prefix')
		return guard(() => nextId(file, prefix))
	},
	repair: (args: Args): unknown => {
		const { flags } = parse(args)
		const evidence = flags.has('evidence') ? one(flags, 'evidence') : 'none'
		if (!['a', 'b', 'both', 'none'].includes(evidence)) throw new UsageError('--evidence is a, b, both, or none')
		const side = (n: 'a' | 'b') =>
			guard(() => parseSide(one(flags, n), flags.has(`${n}-date`) ? one(flags, `${n}-date`) : undefined))
		const fromCode = flags.has('from-code') ? one(flags, 'from-code') : undefined
		if (fromCode !== undefined && fromCode !== 'a' && fromCode !== 'b') throw new UsageError('--from-code is a or b')
		const yesNo = (name: string) => {
			const value = one(flags, name)
			if (value !== 'yes' && value !== 'no') throw new UsageError(`--${name} is yes or no`)
			return value === 'yes'
		}
		const above =
			flags.has('above-old') || flags.has('above-new')
				? { old: yesNo('above-old'), new: yesNo('above-new') }
				: undefined
		if (above !== undefined && fromCode === undefined)
			throw new UsageError('--above-old and --above-new need --from-code')
		const [a, b] = [side('a'), side('b')]
		return guard(() => repair(a, b, evidence as Evidence, fromCode, above))
	},
	conservative: (args: Args): unknown => {
		const { flags, rest } = parse(args)
		const rev = flags.has('before') ? one(flags, 'before') : undefined
		if (rev !== undefined && rest.length !== 1)
			throw new UsageError('conservative --before <rev> takes the one spec path')
		if (rev === undefined && rest.length !== 2)
			throw new UsageError('conservative takes the spec before and after, or a spec and --before <rev>')
		const after = rest[rev === undefined ? 1 : 0] as string
		return guard(() => ({ ...conservativeOf({ before: rest[0], after, rev }), next: NEXT_REVIEW }))
	},
	deprecate: (args: Args): unknown => {
		const { flags, rest } = parse(args)
		const path = rest[0]
		if (path === undefined) throw new UsageError('deprecate takes the spec path')
		const file = specFile(path)
		if (!file) throw new UsageError(`no spec at ${path}`)
		return guard(() => deprecate(file, flags.has('replaced-by') ? one(flags, 'replaced-by') : undefined))
	},
	facts: (args: Args): unknown => {
		const path = args[0]
		if (path === undefined) throw new UsageError('facts takes a spec path')
		return guard(() => facts(path))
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
/** The commands a skill's script takes, with their usage, `check` first where it takes it (arguments.spec.md E5). */
function help(names: readonly Subcommand[]) {
	const ordered = [...names].sort((a, b) => Number(b === 'check') - Number(a === 'check'))
	return { commands: ordered.map((command) => ({ command, usage: USAGE[command].map((u) => `rules.mjs ${u}`) })) }
}

/** held.spec.md E10: the workflow's gate names the specs it covers, so none that still holds a statement passes. */
export function needsSpec(argv: readonly string[]): void {
	if (argv[0] === 'gate' && !argv.includes('--spec') && !argv.includes('--help'))
		throw new UsageError('gate takes --spec <spec folder>, once for each feature the change touched')
}

export function serve(names: readonly Subcommand[], argv: string[]): unknown {
	const [cmd, ...args] = argv
	if (cmd === undefined || cmd === '--help') return help(names)
	if (!(names as readonly string[]).includes(cmd)) {
		throw new UsageError(`unknown subcommand: ${cmd}`)
	}
	try {
		takes(cmd as Subcommand, args)
		reportOldSettings()
		return commands[cmd as Subcommand](args)
	} catch (e) {
		const usage = USAGE[cmd as Subcommand]
		if (!(e instanceof UsageError) || e instanceof Refused) throw e
		throw new UsageError([e.message, ...usage.map((u) => `usage: rules.mjs ${u}`)].join('\n'))
	}
}
