// The parts of the hand-off that say what the run did (carry.spec.md E63), each finished text for the reply. The run
// holds every step, so what it did is known to the script, and no agent has to gather it.
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { entries } from '../spec/conservative.js'
import { verdictsOf } from './owed.js'
import { isCodeSpec, type Planned, pathOf, type Run } from './run.js'

const split = (ref: string): [path: string, id: string] => {
	const at = ref.lastIndexOf('#')
	return [pathOf(ref.slice(0, at)), ref.slice(at + 1)]
}
/** A statement's words in quotes, with the sentence closed once. */
const quoted = (text: string) => `“${text}”${/[.!?]$/.test(text) ? '' : '.'}`
const list = (items: string[]) => items.map((i) => `- ${i}`).join('\n')

/** What each statement the change added or reworded says now, whose words they are, and what they replaced. */
function statements(root: string, run: Run, told: ReadonlySet<string>): string[] {
	const planned = (ref: string): Planned | undefined =>
		run.planned.find((p) => p.matches === ref || p.others.includes(ref) || p.agrees?.includes(ref))
	const followed = run.planned
		.filter((p) => p.action === 'rewrite' || p.action === 'replace')
		.flatMap((p) => [p.matches as string, ...p.others])
		.filter((ref) => isCodeSpec(split(ref)[0]))
	const source = (ref: string) => (run.revised?.includes(ref) ? 'written for the review' : 'taken from your code')
	return [...new Set([...run.placed, ...followed])]
		.filter((ref) => !told.has(ref))
		.flatMap((ref) => {
			const [path, id] = split(ref)
			const now = entries(existsSync(resolve(root, path)) ? readFileSync(resolve(root, path), 'utf8') : '').byId.get(id)
			const was = entries(run.before[path] ?? '').byId.get(id)
			if (!now) return []
			const says = `${ref} (${now.state})`
			if (was?.text === now.text)
				return [
					`${says} was written before this run${planned(ref) ? ', and the code does what it says' : ''}: ${quoted(now.text)}`,
				]
			return was
				? [
						`${says}, ${source(ref)}, now reads ${quoted(now.text)} It replaces ${quoted(was.text)} That was ${was.state}.`,
					]
				: [`${says}, ${source(ref)}, is new: ${quoted(now.text)}`]
		})
}

/** Each touched project criterion's verdict, and whether the gate passes over them. */
function verdicts(root: string, run: Run): string | undefined {
	const all = verdictsOf(root, run)
	if (all.length === 0) return undefined
	const said = all.map((v) => `${v.ref} ${v.verdict ? `is \`${v.verdict}\`` : 'has no verdict that stands'}`).join('; ')
	// One the change did not place and that nothing judges was so before it (implement-workflow E24, E25).
	const older = all.filter((v) => !v.passes && v.verdict === 'unevaluated' && !run.placed.includes(v.ref))
	const blocking = all.filter((v) => !v.passes && !older.includes(v))
	return [
		`Verdicts: ${said}.`,
		older.length > 0
			? `Nothing traces ${older.map((v) => v.ref).join(', ')} to a check yet. That is older than your edit and held nothing back.`
			: '',
		blocking.length > 0
			? `The gate does not pass, because of ${blocking.map((v) => v.ref).join(', ')}${run.standing ? `: ${run.standing}` : ''}.`
			: 'The gate passes for what your edit changed.',
	]
		.filter(Boolean)
		.join(' ')
}

/** What the Oracle's review came to. What it only reports is given with the judge's findings. */
function oracle(run: Run): string | undefined {
	if (run.unreviewed) return `The Oracle did not review the change: ${run.unreviewed}.`
	if (!run.reviewed) return undefined
	if (run.reviewed.length === 0) return 'The Oracle reviewed the change and found nothing.'
	if (run.reconciled?.done)
		return `The Oracle’s review found this about the change, and it was acted on: ${run.reconciled.done}.`
	if (run.reconciled?.not) return `The Oracle’s review found this about the change: ${run.reconciled.not}.`
	return 'The Oracle reviewed the change and found nothing it brought.'
}

/** What the run did, in the order the Council reads it. */
export function handOff(
	root: string,
	run: Run,
	told: ReadonlySet<string>,
	edit: string,
): { first: string[]; last: string[] } {
	const stated = statements(root, run, told)
	const replaced = told.size > 0 || stated.some((s) => s.includes('It replaces “'))
	return {
		first:
			stated.length > 0
				? [
						`Statements the change added or touched. ${edit}\n${list(stated)}${replaced ? '' : '\n\nNo statement was overridden.'}`,
					]
				: told.size > 0
					? []
					: ['No statement of the spec changed, so only the implementation gate ran, and the spec gate did not.'],
		last: [
			run.placed.length > 0 ? 'The spec was reviewed and is recorded ready.' : undefined,
			verdicts(root, run),
			oracle(run),
			run.recorded?.commit
				? `The work is committed (${run.recorded.commit}), and nothing is pushed.${run.recorded.beside?.length ? ` Committed with it, and not this run’s work: ${run.recorded.beside.join(', ')}.` : ''}`
				: run.recorded?.not
					? `The work is not committed: ${run.recorded.not}.`
					: undefined,
		].filter((l): l is string => l !== undefined),
	}
}
