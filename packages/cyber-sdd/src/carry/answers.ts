// The keys the answers of each step take (carry.spec.md). A key anywhere else is refused, never dropped in silence.
import type { Step } from './machine.js'
import { Refusal } from './run.js'

/** An object's keys, or a list of such objects; `*` stands for any key, as a statement's ref. */
type Shape = { [key: string]: Shape | true }

const SHAPES: Partial<Record<Step, Shape>> = {
	derive: {
		statements: { text: true, source: true, matches: { '*': true } },
		said: { reason: true, where: true },
		council: { words: true, where: true },
		unaffected: { '*': true },
	},
	check: { old: { failure: true, statement: true }, other: true },
	compare: { '*': { old: true, new: true } },
	reason: { '*': { reason: true, fits: true, council: true, asks: true } },
	ready: { unjudged: true },
	judge: { findings: true },
	fix: { changesBehavior: true, unfixed: true },
	verdicts: { standing: true },
	review: { findings: true, unreviewed: true },
	reconcile: { unfixed: true, changesBehavior: true },
	commit: { uncommitted: true },
}

/** Where each known key belongs, to say so when it stands elsewhere. */
function belongs(shape: Shape, key: string, path = 'the top of the answers'): string | undefined {
	if (key in shape) return path
	for (const [name, inner] of Object.entries(shape)) {
		if (inner === true) continue
		const found = belongs(inner, key, `each entry of ${name}`)
		if (found) return found
	}
}

export function onlyKnownKeys(step: Step, answers: unknown): void {
	const top = SHAPES[step] ?? {}
	const walk = (value: unknown, shape: Shape, at: string): void => {
		if (Array.isArray(value)) {
			for (const [i, v] of value.entries()) walk(v, shape, `${at}[${i}]`)
			return
		}
		if (typeof value !== 'object' || value === null) return
		for (const [key, v] of Object.entries(value)) {
			const inner = shape[key] ?? shape['*']
			if (inner === undefined) {
				const where = belongs(top, key)
				throw new Refusal(
					`${step} takes no ${key} ${at ? `inside ${at}` : 'at the top'}${where ? `: it belongs at ${where}` : ''}; nothing was recorded`,
				)
			}
			if (inner !== true) walk(v, inner, at ? `${at}.${key}` : key)
		}
	}
	walk(answers, top, '')
}
