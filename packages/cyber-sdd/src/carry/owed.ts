// The project criteria an edit touches and the verdicts recorded of them (carry.spec.md E56). A verdict is read from the
// record its Write left, never taken from the agent.

import { existsSync, readFileSync } from 'node:fs'
import { dirname, relative, resolve } from 'node:path'
import { readRealizations } from '../realization/read.js'
import { reverseIndex } from '../realization/select.js'
import { entries } from '../spec/conservative.js'
import { makeResolver } from '../spec/resolve.js'
import { readAnnotation } from '../spec/statement.js'
import { waiting } from '../verdicts/held.js'
import { recordAt, verdictRowStaleness } from '../verdicts/read.js'
import { isVerdict, passesGate } from '../verdicts/verdicts.js'
import { isCodeSpec, nameOf, pathOf, type Run } from './run.js'

const isCriterion = (id: string) => /^R\d/.test(id)
const textOf = (root: string, path: string) =>
	existsSync(resolve(root, path)) ? readFileSync(resolve(root, path), 'utf8') : ''

/** The criteria whose realization has an edge on a changed file; one that cannot be read says nothing here, as its own check does. */
function realizedOn(root: string, run: Run): string[] {
	try {
		return reverseIndex(readRealizations(root, run.features), Object.keys(run.files), []).touches.map((t) => t.ref)
	} catch {
		return []
	}
}

/** The project criteria the edit touches: each one the run placed, and each one the code spec beside a changed file comes from. */
function touched(root: string, run: Run): string[] {
	const out = new Set<string>()
	const add = (path: string, id: string) => {
		if (isCriterion(id) && run.features.includes(nameOf(path)) && entries(textOf(root, path)).byId.has(id))
			out.add(`${nameOf(path)}#${id}`)
	}
	for (const ref of run.placed) {
		const at = ref.lastIndexOf('#')
		const path = pathOf(ref.slice(0, at))
		if (!isCodeSpec(path)) add(path, ref.slice(at + 1))
	}
	// What the edit was said to do already, and what a realization has standing on a changed file.
	const said = run.planned.flatMap((p) => (p.relation === 'same' ? [p.matches as string] : (p.agrees ?? [])))
	for (const ref of [...said, ...realizedOn(root, run)]) {
		const at = ref.lastIndexOf('#')
		const path = pathOf(ref.slice(0, at))
		if (!isCodeSpec(path)) add(path, ref.slice(at + 1))
	}
	const resolver = makeResolver(root)
	for (const file of Object.keys(run.files)) {
		const spec = file.replace(/\.[^./]+$/, '.spec.md')
		for (const { annotation } of entries(textOf(root, spec)).byId.values()) {
			const read = annotation === undefined ? undefined : readAnnotation(annotation)
			for (const item of read?.ok ? read.annotation.from : [])
				for (const above of resolver.names(item, resolve(root, spec), 'from')) add(relative(root, above.file), above.id)
		}
	}
	return [...out].sort()
}

export interface Judged {
	ref: string
	/** The recorded verdict, while the row that holds it stands. */
	verdict?: string
	passes: boolean
}

/** The verdict each touched project criterion has in its feature's record. */
export function verdictsOf(root: string, run: Run): Judged[] {
	return touched(root, run).map((ref) => {
		const [feature = '', id = ''] = ref.split('#')
		const record = `${dirname(pathOf(feature))}/verdicts.md`
		try {
			if (verdictRowStaleness(root, record, id).stale) return { ref, passes: false }
			const verdict = recordAt(root, record).verdicts.find((r) => r.Criterion === id)?.Verdict ?? ''
			return { ref, verdict, passes: isVerdict(verdict) && passesGate(verdict) }
		} catch {
			return { ref, passes: false }
		}
	})
}

/** The statements no code spec holds yet, by spec folder. */
const heldBack = (root: string, run: Run) =>
	waiting(
		run.features.map((f) => dirname(pathOf(f))).filter((f) => existsSync(resolve(root, f))),
		root,
	).filter((w) => w.blocks)

/** What the verdict step has to bring, for the call that brings it. */
export function owedBy(root: string, run: Run): string[] {
	const refs = verdictsOf(root, run)
		.filter((v) => v.verdict === undefined)
		.map((v) => v.ref)
	const specs = [...new Set(refs.map((r) => dirname(pathOf(r.split('#')[0] as string))))]
	return [
		...heldBack(root, run).map(
			(w) =>
				`Send code-controller \`Write:\` with each statement held in ${w.spec} for a code spec: ${w.held.join('; ')}.`,
		),
		...(refs.length > 0
			? [
					`Send code-controller \`Ask:\` for the verdicts of ${refs.join(', ')}, run \`rules.mjs gate ${specs.map((s) => `--spec ${s}`).join(' ')} <verdict>...\` over them, and send them to spec-controller as one \`Write:\` that records each, one with no collaboration graph as \`unevaluated\`, and changes no statement.`,
				]
			: []),
	]
}
