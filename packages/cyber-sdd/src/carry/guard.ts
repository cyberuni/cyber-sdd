// The refusal of a write of a statement that the open run does not allow (carry.spec.md): the commands that write
// statements ask here first, so a run cannot be skipped by writing the spec directly. A write that names the Council's
// decision is never refused.
import { relative, resolve, sep } from 'node:path'
import { git } from '../spec/markdown.js'
import { isSettled } from '../spec/statement.js'
import {
	ARCHITECTURE,
	isCodeSpec,
	nameOf,
	openRun,
	PROJECT_SPEC,
	Refusal,
	type Run,
	runLine,
	uncarried,
} from './run.js'

export interface Write {
	kind: 'create' | 'update' | 'remove'
	/** The spec file written. */
	file: string
	id?: string
	/** The state the statement holds now, for an update or a removal; the one asked for, for a create. */
	state: string
	/** The state an update leaves it in, when it gives one. */
	becomes?: string
	/** What a created statement cites as its sources. */
	from?: string[]
	/** Whether the call names a decision of the Council. */
	decided: boolean
}

/** A reference as the run keeps it: a bare ID is of the spec written. */
const own = (path: string, ref: string) => (ref.includes('#') ? ref : `${nameOf(path)}#${ref}`)

/** A code-spec statement the open run asks the Council about stays as it is until the answer, on whoever's word. */
function waitingRefusal(root: string, path: string, id: string | undefined): string | undefined {
	if (git(root, 'rev-parse', '--git-dir') === undefined) return undefined
	let run: Run | undefined
	try {
		run = openRun(root)
	} catch (error) {
		if (error instanceof Refusal) return undefined
		throw error
	}
	const ref = `${path}#${id}`
	return run?.planned.some((p) => (p.action === 'defer' && p.matches === ref) || p.waiting.includes(ref))
		? `a run is open at step ${run.step} for ${runLine(root, run)}, and its report asks the Council about ${ref}: the statement stays as it is until the Council answers that question; nothing was written`
		: undefined
}

/** The message that refuses the write, or undefined when it may go on. */
export function carryRefusal(root: string, write: Write): string | undefined {
	const path = relative(resolve(root), resolve(root, write.file)).split(sep).join('/')
	if (isCodeSpec(path)) return waitingRefusal(root, path, write.id)
	if (write.decided) return undefined
	const feature = /^\.agents\/spec\/([^/]+)\//.exec(path)?.[1]
	const project = path === PROJECT_SPEC || path === ARCHITECTURE
	if ((feature === undefined && !project) || git(root, 'rev-parse', '--git-dir') === undefined) return undefined
	let run: Run | undefined
	try {
		run = openRun(root)
	} catch (error) {
		if (error instanceof Refusal) return `${error.message}; nothing was written`
		throw error
	}
	if (run === undefined) {
		if (feature === undefined || write.kind === 'create' || write.state !== 'tentative') return undefined
		// A repository with no commit yet holds nothing to compare the code with.
		if (git(root, 'rev-parse', '--verify', '-q', 'HEAD') === undefined) return undefined
		let changed: boolean
		try {
			changed = uncarried(root, { features: [feature] }).length > 0
		} catch (error) {
			if (error instanceof Refusal) return `${error.message}; nothing was written`
			throw error
		}
		return changed
			? `code of ${feature} changed since its spec did, and ${write.id} is tentative: run \`carry start ${feature}\`, which says what the code may change, or pass the Council's words with --add-decided-by (--decided-by to remove); nothing was written`
			: undefined
	}
	if (feature !== undefined && !run.features.includes(feature)) return undefined
	const out = `when this session, or the one it resumes, started the run for this job, run \`carry next\` and do what it prints, or end it with \`carry drop <feature>...\`; otherwise leave it to its session and work in a worktree of your own; or pass the Council's words with --add-decided-by (--decided-by to create or remove); nothing was written`
	const at = `a run is open at step ${run.step} for ${runLine(root, run)}`
	if (!['place', 'ready', 'answer', 'reconcile'].includes(run.step)) return `${at}, which writes no statement: ${out}`
	// What the review finds is answered in what the edit placed: a statement of its own would be reviewed in turn.
	if (
		run.step === 'ready' &&
		write.kind === 'create' &&
		!write.from?.some((ref) => run.placed.includes(own(path, ref)))
	)
		return `${at}: a finding adds no statement of its own. Reword or remove what the edit placed; one split off cites the one it comes from, ${run.placed.join(', ')}, with --from; and a gap is reported, with --older where the text before the edit had it: ${out}`
	// A use case keeps its own state: an update gives it none.
	const left = write.kind === 'create' ? write.state : write.kind === 'update' ? write.becomes : undefined
	if (run.step === 'reconcile') {
		// What answers a finding of the Oracle is the agent's: never the Council's word, and never over it.
		if (write.kind !== 'create' && isSettled(write.state))
			return `${at}: ${write.id} is ${write.state}, and a finding on a settled statement is the Council’s: ${out}`
		if (left !== undefined && !write.id?.startsWith('UC') && !['derived', 'borrowed', 'assumed'].includes(left))
			return `${at}: a statement written for a finding is derived, borrowed, or assumed, not ${left}: ${out}`
	} else if (left !== undefined && !write.id?.startsWith('UC') && left !== 'derived')
		return `${at}: a statement taken from the code is derived, not ${left}: ${out}`
	const ref = `${nameOf(path)}#${write.id}`
	if (run.planned.some((p) => (p.action === 'ask-tentative' && p.matches === ref) || p.waiting.includes(ref)))
		return `${at}: ${write.id} waits on the Council: ${out}`
	return undefined
}
