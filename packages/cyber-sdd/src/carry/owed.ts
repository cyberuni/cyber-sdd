// What the workflow still owes for an edit once the run is built and judged (carry.spec.md E56). A run that ends its
// turn at the report has read "report" as the end of the job, so the steps a file can show as missing are named by it.
import { existsSync, readFileSync } from 'node:fs'
import { dirname, relative, resolve } from 'node:path'
import { entries } from '../spec/conservative.js'
import { makeResolver } from '../spec/resolve.js'
import { readAnnotation } from '../spec/statement.js'
import { waiting } from '../verdicts/held.js'
import { verdictRowStaleness } from '../verdicts/read.js'
import { isCodeSpec, nameOf, pathOf, type Run } from './run.js'

const isCriterion = (id: string) => /^R\d/.test(id)
const textOf = (root: string, path: string) =>
	existsSync(resolve(root, path)) ? readFileSync(resolve(root, path), 'utf8') : ''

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

/** Whether the feature's record holds a verdict of the criterion that still stands. */
function judged(root: string, ref: string): boolean {
	const [feature = '', id = ''] = ref.split('#')
	try {
		return !verdictRowStaleness(root, `${dirname(pathOf(feature))}/verdicts.md`, id).stale
	} catch {
		return false
	}
}

export interface Owed {
	/** What is missing, as the reply names it. */
	what: string
	/** How to do it, for the agent. */
	how: string
}

/** The steps left out that a file shows: statements no code spec holds yet, and criteria with no verdict that stands. */
export function owedBy(root: string, run: Run): Owed[] {
	const folders = run.features.map((f) => dirname(pathOf(f))).filter((f) => existsSync(resolve(root, f)))
	const held = waiting(folders, root).filter((w) => w.blocks)
	const refs = touched(root, run).filter((ref) => !judged(root, ref))
	const specs = [...new Set(refs.map((r) => dirname(pathOf(r.split('#')[0] as string))))]
	return [
		...held.map((w) => ({
			what: `the statements held in ${w.spec} for a code spec`,
			how: `send code-controller \`Write:\` with each: ${w.held.join('; ')}`,
		})),
		...(refs.length > 0
			? [
					{
						what: `the recorded verdict of ${refs.join(', ')}`,
						how: `ask code-controller for the verdicts, run \`rules.mjs gate ${specs.map((s) => `--spec ${s}`).join(' ')} <verdict>...\` over them, and send them to spec-controller as a \`Write:\` that records them`,
					},
				]
			: []),
	]
}
