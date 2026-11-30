#!/usr/bin/env node
// model-family — did one model family both simulate and score an eval run?
//
// A judge from the same family as the worker shares its blind spots (cyber-civitas decision 0013),
// so `run` and `compare` record both models and say when one family graded its own work. The rule
// for reading a family from a model identifier lives here, once, so the two skills cannot drift.
//
// A family is the vendor that trained the model, read from the vendor namespace or product name the
// identifier carries. Two identical identifiers are one family whatever they name. Anything this
// cannot read is `unknown`, and an `unknown` family never yields `same`: the check says it cannot
// tell rather than guess. The table is deliberately short: a missing vendor reads `unknown`, which
// is loud, never a wrong `different`.
//
// Pure functions are exported for node:test; running the file directly drives the CLI. No
// dependencies — plain node strips the types.

import { pathToFileURL } from 'node:url'

export type FamilyCheck = 'same' | 'different' | 'unknown'

/** Vendor namespaces (`<vendor>/<model>`) and the family each names. */
const NAMESPACES: Record<string, string> = {
	anthropic: 'anthropic',
	claude: 'anthropic',
	openai: 'openai',
	google: 'google',
	gemini: 'google',
	'meta-llama': 'meta',
	meta: 'meta',
	mistralai: 'mistral',
	mistral: 'mistral',
	'x-ai': 'xai',
	xai: 'xai',
	deepseek: 'deepseek',
	qwen: 'alibaba',
}

/** Product-name patterns for a bare identifier, tested in order. */
const PRODUCTS: Array<[RegExp, string]> = [
	[/^(claude|opus|sonnet|haiku|fable)(\b|[-_.\d]|$)/, 'anthropic'],
	[/^(gpt|chatgpt|codex)(\b|[-_.\d]|$)/, 'openai'],
	[/^o\d+(\b|[-_.]|$)/, 'openai'],
	[/^(gemini|gemma)(\b|[-_.\d]|$)/, 'google'],
	[/^(llama|meta-llama)(\b|[-_.\d]|$)/, 'meta'],
	[/^(mistral|mixtral|codestral|ministral)(\b|[-_.\d]|$)/, 'mistral'],
	[/^grok(\b|[-_.\d]|$)/, 'xai'],
	[/^deepseek(\b|[-_.\d]|$)/, 'deepseek'],
	[/^(qwen|qwq)(\b|[-_.\d]|$)/, 'alibaba'],
]

/** The family a model identifier names, or `unknown`. */
export function familyOf(model: string): string {
	const id = model.trim().toLowerCase()
	if (id === '' || id === 'unknown') return 'unknown'
	// Cloud-provider prefixes wrap the vendor's own id: `us.anthropic.claude-…`, `bedrock/anthropic.claude-…`.
	const tokens = id.split(/[/:]/).flatMap((segment) => [segment, ...segment.split('.')])
	for (const token of tokens) {
		const vendor = NAMESPACES[token]
		if (vendor) return vendor
	}
	for (const token of tokens) {
		for (const [pattern, family] of PRODUCTS) if (pattern.test(token)) return family
	}
	return 'unknown'
}

/** One pair's check: identical ids are `same`; otherwise compare families, `unknown` if either is. */
export function checkPair(simulating: string, scoring: string): FamilyCheck {
	const a = simulating.trim().toLowerCase()
	const b = scoring.trim().toLowerCase()
	if (a !== '' && a !== 'unknown' && a === b) return 'same'
	const fa = familyOf(a)
	const fb = familyOf(b)
	if (fa === 'unknown' || fb === 'unknown') return 'unknown'
	return fa === fb ? 'same' : 'different'
}

export interface FamilyReport {
	simulating_model: string
	scoring_model: string
	family_check: FamilyCheck
	warnings: string[]
}

/** The run's check and the warnings to print and record: `same` warns, `unknown` says it cannot tell. */
export function checkRun(simulating: string, scoring: string): FamilyReport {
	const family_check = checkPair(simulating, scoring)
	const warnings: string[] = []
	if (family_check === 'same') {
		const family = familyOf(scoring)
		const named = family === 'unknown' ? 'the same model' : `family ${family}`
		warnings.push(
			`same-family: ${simulating} (simulating) and ${scoring} (scoring) are ${named}; the judge shares the worker's blind spots, so a pass is weaker evidence`,
		)
	} else if (family_check === 'unknown') {
		warnings.push(
			`family-unknown: cannot tell whether one family graded its own work (simulating ${simulating}, scoring ${scoring})`,
		)
	}
	return { simulating_model: simulating, scoring_model: scoring, family_check, warnings }
}

// ─── CLI ──────────────────────────────────────────────────────────────────────

const USAGE = `usage: model-family.mjs --simulating <model> --scoring <model>

Prints JSON: { simulating_model, scoring_model, family_check: same|different|unknown, warnings }.
Pass "unknown" for a model the run cannot name.`

export function main(argv: string[]): { code: number; out: string } {
	if (argv.includes('--help') || argv.length === 0) return { code: 0, out: USAGE }
	const values: Record<string, string> = {}
	for (let i = 0; i < argv.length; i += 2) {
		const flag = argv[i] ?? ''
		const value = argv[i + 1]
		if ((flag !== '--scoring' && flag !== '--simulating') || value === undefined || flag in values)
			return { code: 2, out: `unexpected argument: ${flag}\n${USAGE}` }
		values[flag] = value
	}
	const simulating = values['--simulating']
	const scoring = values['--scoring']
	if (simulating === undefined || scoring === undefined)
		return { code: 2, out: `--simulating and --scoring are both required\n${USAGE}` }
	return { code: 0, out: JSON.stringify(checkRun(simulating, scoring), null, 2) }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
	const { code, out } = main(process.argv.slice(2))
	;(code === 0 ? process.stdout : process.stderr).write(`${out}\n`)
	process.exit(code)
}
