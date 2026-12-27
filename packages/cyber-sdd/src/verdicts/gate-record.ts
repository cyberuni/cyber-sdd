// The gate over a code spec's verdict record (gate-record.spec.md): each criterion's verdict is read from its row, and one
// this run has not decided refuses the gate, so no gate result exists for a verdict that was never recorded.
import { existsSync, readFileSync, realpathSync } from 'node:fs'
import { join, relative, resolve, sep } from 'node:path'
import { checksOf, criteriaOf, uncoveredCriteria } from '../edges/criterion-coverage.js'
import { git } from '../spec/markdown.js'
import { parseInputs, staleness, statementChange } from './hash.js'
import { parseMarked } from './marked.js'
import { verdictRowStaleness } from './read.js'
import { CRITERION, criterionIn, loadRecord, parseRecord, type Row, specBeside } from './record.js'
import { decideGate, isVerdict, nextVerdict, passesGate, type Verdict } from './verdicts.js'

export type RecordGate = {
	passes: boolean
	/** Each verdict that stops the gate, by its criterion or its piece. */
	blocking: { criterion?: string; piece?: string; verdict: Verdict }[]
	scriptFailed?: true
	criteria: { criterion: string; verdict: Verdict; unsettled?: string; reason?: string }[]
	/** The changed pieces, each with its judge's verdict. */
	pieces: { piece: string; verdict: Verdict; reason?: string }[]
	/** The criteria no test and no eval case covers that are older than the change (E8). */
	older: string[]
	/** What is left for the caller to do. */
	next?: string[]
}

/** A criterion this run has not decided: why, and what decides it (E2 to E6). */
type Undecided = { id: string; why: string; todo: string; command: string }

export type GateOptions = {
	root: string
	/** The record's path, from `root`. */
	file: string
	scriptPassed: boolean
	/** The change's base, or `none`. */
	base: string
	/** The criteria the call asks about; none means each one of the spec. */
	criteria?: string[]
	/** The changed pieces no judge could grade. */
	unjudged?: string[]
	/** The script the commands it prints run. */
	script: string
}

/** The gate is refused: a verdict is not in the record. */
export class Undecidable extends Error {}

const COUNCIL = new Set(['declined', 'known-issue'])

const quote = (word: string): string => (/^[\w./#:@=-]+$/.test(word) ? word : `'${word.replace(/'/g, `'\\''`)}'`)

function verdictOf(row: Row): Verdict {
	const v = row.Verdict ?? ''
	if (!isVerdict(v)) throw new Error(`the row of ${row.Criterion} holds no verdict: ${v || '(empty)'}`)
	return v
}

/** Decides the gate from the record, or throws `Undecidable` naming each criterion this run has not decided. */
export function gateRecord(options: GateOptions): RecordGate {
	const { root, file, base } = options
	const path = resolve(root, file)
	const spec = specBeside(path)
	if (!path.endsWith('.verdicts.md') || spec === undefined)
		throw new Error(`${file} sits beside no code spec: give the <name>.verdicts.md beside <name>.spec.md`)
	const specFile = file.replace(/\.verdicts\.md$/, '.spec.md')
	const ids = criteriaOf(readFileSync(spec, 'utf8'))
	const asked = options.criteria?.map((c) => criterionIn(path, root, c))
	const strange = asked?.filter((c) => !ids.includes(c)) ?? []
	if (strange.length > 0)
		throw new Error(`${specFile} has no criterion ${strange.join(', ')}; it has ${ids.join(', ')}`)
	const head = git(root, 'rev-parse', 'HEAD')?.trim()
	if (!head) throw new Error('the gate reads the rows recorded at the current commit, and there is none here')

	// E11: with nothing to compare, only the call can say that a piece changed, and it then has a base to give.
	if (base === 'none' && options.unjudged?.length)
		throw new Undecidable(
			`--base none says there is no change, so no piece changed and none is unjudged: run this gate again without --unjudged. Only when the call itself names ${options.unjudged.join(', ')} as changed, keep --unjudged and give the change's base, or HEAD when it is not known`,
		)

	const rows = loadRecord(root, file, 'code').verdicts
	const committed = parseRecord(git(root, 'show', `HEAD:./${file}`) ?? '').verdicts
	const find = (from: Row[], id: string) => from.find((r) => criterionIn(path, root, r.Criterion ?? '') === id)
	const isCurrent = (row: Row): boolean => (row.Commit ?? '').length >= 4 && head.startsWith(row.Commit as string)
	const changedInputs = (row: Row) => staleness(root, parseInputs(row.Inputs ?? ''))
	const stands = (id: string) => !verdictRowStaleness(root, file, id).stale

	const checks = checksOf(spec)
	/** The files whose tests or eval cases cover a criterion, from the root (E18). */
	const checkOf = (id: string): string[] =>
		(checks.get(id) ?? []).map((f) => relative(realpathSync(root), f).split(sep).join('/'))

	const command = (id: string, row: Row | undefined, verdict = '<verdict>', extra: string[] = []): string => {
		const known = parseInputs(row?.Inputs ?? '')
			.map((i) => i.path)
			.filter((p) => existsSync(join(root, p.replace(/#[A-Za-z][\w-]*$/, ''))))
		const own = CRITERION.test(id) ? `${specFile}#${id}` : specFile
		const inputs = [...new Set([own, ...known])]
		const missing = known.some((p) => p !== own) || verdict === 'unevaluated' ? [] : ['<its code>', '<its check>']
		return [
			...['node', options.script, 'record', 'code', '--file', file, '--criterion', id],
			...[
				'--case',
				row?.Case || checkOf(id).find((f) => !f.endsWith('evals.yaml')) || "<the test's file, or the eval case's id>",
				'--verdict',
				verdict,
			],
			...(row?.Judge ? ['--judge', '<the model that judged it>'] : []),
			...[...inputs, ...missing].flatMap((i) => ['--input', i]),
			...extra,
		]
			.map(quote)
			.join(' ')
	}

	/** Why the row of a criterion does not decide it for this run, or undefined when it does (E1 to E6). */
	const undecided = (id: string, row: Row | undefined): Undecided | undefined => {
		if (row === undefined)
			return {
				id,
				why: 'has no row',
				todo: `run its check, in ${checkOf(id).join(', ')}, then record the verdict`,
				command: command(id, row),
			}
		const verdict = verdictOf(row)
		// E18: this is asked only of a criterion that a test or an eval case covers.
		if (verdict === 'unevaluated' && /^none\b/i.test(row.Case ?? ''))
			return {
				id,
				why: `reads unevaluated, as if nothing checked it, and ${checkOf(id).join(', ')} names it`,
				todo: 'run that check, then record the verdict',
				command: command(id, undefined),
			}
		const recheck =
			statementChange(root, parseInputs(row.Inputs ?? ''), id) === 'same'
				? []
				: ['--recheck', '<what comparing its tests with the new text found>']
		if (COUNCIL.has(verdict) && !stands(id))
			return {
				id,
				why: `reads ${verdict}, and its statement changed since, so the Council's word is no longer in force`,
				todo: 'run its check, record the verdict it gives, and return the criterion to the caller for the Council',
				command: command(id, row, '<verdict>', recheck),
			}
		const stale = changedInputs(row)
		const changed = stale.unknown ? 'an input its row does not record' : stale.changed.join(', ')
		if (!isCurrent(row) || stale.stale) {
			const why = isCurrent(row)
				? `reads ${verdict}, and ${changed} changed since its check ran`
				: `reads ${verdict} from ${row.Commit || 'no commit'}, before this commit: a base verdict, or the Council's, not this run's`
			if (!COUNCIL.has(verdict))
				return {
					id,
					why,
					todo: 'run its check, then record the verdict',
					command: command(id, row, '<verdict>', recheck),
				}
			return {
				id,
				why,
				todo: `run its check, then record the verdict that \`next --standing ${verdict} --run <verdict>\` prints`,
				command: command(id, row, '<verdict>', ['--reason', `${row.Reason ?? ''}; run: <verdict>`]),
			}
		}
		// E6: a verdict written over a Council row that still stood is not what `next` gives.
		const was = find(committed, id)
		if (was === undefined || !COUNCIL.has(was.Verdict ?? '') || changedStatement(id, was)) return undefined
		const now = nextVerdict(verdictOf(was), verdict).verdict
		if (now === verdict) return undefined
		return {
			id,
			why: `reads ${verdict} over the Council's ${was.Verdict}, which still stands`,
			todo: `record it as ${now}, with the run beside it`,
			command: command(id, row, now, ['--reason', `${was.Reason ?? ''}; run: ${verdict}`]),
		}
	}
	const changedStatement = (id: string, was: Row): boolean =>
		statementChange(root, parseInputs(was.Inputs ?? ''), id) !== 'same'

	const uncovered = uncoveredCriteria(spec, base)
	const gap = new Set(uncovered.changed.map((c) => c.id))
	const older = new Set(uncovered.older)
	const criteria: RecordGate['criteria'] = []
	const open: Undecided[] = []
	const next: string[] = []
	for (const id of ids) {
		if (asked !== undefined && !asked.includes(id) && !gap.has(id)) continue
		const row = find(rows, id)
		if (gap.has(id) || older.has(id)) {
			// E7 to E9: no check to run, so nothing is asked of the record but the Council's word.
			const council = row !== undefined && COUNCIL.has(row.Verdict ?? '') && stands(id)
			if (council) criteria.push({ criterion: id, verdict: nextVerdict(verdictOf(row), 'unevaluated').verdict })
			else if (gap.has(id)) {
				criteria.push({ criterion: id, verdict: 'unevaluated', reason: 'no test and no eval case names it' })
				if (row === undefined || !isCurrent(row) || row.Verdict !== 'unevaluated')
					next.push(
						`record ${id}: ${command(id, { Case: `none: no test and no eval case names ${id}` }, 'unevaluated')}`,
					)
			}
			continue
		}
		const why = undecided(id, row)
		if (why !== undefined) {
			open.push(why)
			continue
		}
		const { Unsettled: unsettled, Reason: reason } = row as Row
		criteria.push({
			criterion: id,
			verdict: verdictOf(row as Row),
			...(unsettled && unsettled !== 'none' ? { unsettled } : {}),
			...(reason ? { reason } : {}),
		})
		const was = find(committed, id)
		if (
			was !== undefined &&
			COUNCIL.has(was.Verdict ?? '') &&
			!COUNCIL.has(row?.Verdict ?? '') &&
			changedStatement(id, was)
		)
			next.push(`return ${id} to the caller for the Council: its statement changed since it read ${was.Verdict}`)
	}

	const pieces: RecordGate['pieces'] = (options.unjudged ?? []).map((piece) => ({
		piece,
		verdict: 'unevaluated',
		reason: 'no judge graded it',
	}))
	for (const row of rows) {
		const piece = criterionIn(path, root, row.Criterion ?? '')
		// E10: a grade of an earlier commit is not of this change's pieces.
		if (CRITERION.test(piece) || !isCurrent(row)) continue
		if (!changedInputs(row).stale)
			pieces.push({ piece, verdict: verdictOf(row), ...(row.Reason ? { reason: row.Reason } : {}) })
		else if (!options.unjudged?.length)
			open.push({
				id: piece,
				why: `was graded ${verdictOf(row)}, and ${changedInputs(row).changed.join(', ')} changed since`,
				todo: 'have a judge grade the piece again and record that, or name it with --unjudged when none can',
				command: command(piece, row, '<holds|strained>'),
			})
	}
	if (options.unjudged?.length)
		next.push(
			`tell the Council, in the reply, that ${options.unjudged.join(', ')} was not judged and why, and that the gate does not pass until a judge grades it`,
		)
	if (open.length > 0) throw new Undecidable(refusal(file, open))
	if (pieces.length === 0 && base !== 'none')
		next.push(
			'no piece was graded at this commit: when the change touched one, have it graded, or name it with --unjudged',
		)

	// E20: the judge marks its findings only on a hand edit, whose quality stops nothing (parent R231).
	const marked = pieces.filter((p) => p.verdict === 'strained' && parseMarked(p.reason ?? '').length > 0)
	const deciding = pieces.filter((p) => !marked.includes(p))
	if (marked.length > 0)
		next.push(
			`the findings the judge marked on ${marked.map((p) => p.piece).join(', ')} stop nothing, since they are on a hand edit: fix none here, and return each with its mark; the workflow fixes what the judge is sure of and reports the rest`,
		)

	const { passes, scriptFailed } = decideGate({
		verdicts: [...criteria, ...deciding].map((c) => c.verdict),
		scriptPassed: options.scriptPassed,
	})
	return {
		passes,
		blocking: [
			...criteria.filter((c) => !passesGate(c.verdict)).map(({ criterion, verdict }) => ({ criterion, verdict })),
			...deciding.filter((p) => !passesGate(p.verdict)).map(({ piece, verdict }) => ({ piece, verdict })),
		],
		...(scriptFailed ? { scriptFailed } : {}),
		criteria,
		pieces,
		older: uncovered.older,
		...(next.length > 0 ? { next } : {}),
	}
}

function refusal(file: string, open: Undecided[]): string {
	return [
		`the gate is not decided: ${file} holds no verdict of this run for ${open.map((o) => o.id).join(', ')}. Do what each line says, then run this gate again:`,
		...open.flatMap((o) => [`- ${o.id} ${o.why}: ${o.todo}:`, `  ${o.command}`]),
	].join('\n')
}
