// R175: value settings. The first file that sets a key answers: the repository's, then the user's, then the default.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

const DEFAULTS = { flakyReruns: 5, specReviewRounds: 6, mode: 'default' } as const

/** E10: how a change is built, `tdd` being one test case at a time, red before green. */
const MODES: readonly unknown[] = ['default', 'tdd']
export type ConfigKey = keyof typeof DEFAULTS

export type ConfigLocation = { repoRoot: string; home: string }
export type Source = 'repo' | 'user' | 'default'

export function isKey(key: string): key is ConfigKey {
	return Object.hasOwn(DEFAULTS, key)
}

function configPath(where: 'repo' | 'user', loc: ConfigLocation): string {
	return join(where === 'repo' ? loc.repoRoot : loc.home, '.agents', 'cyber-sdd', 'config.json')
}

/** The settings of a layer's file, empty when it is missing, or undefined when it holds no JSON object. */
function readFile(path: string): Record<string, unknown> | undefined {
	if (!existsSync(path)) return {}
	try {
		const parsed: unknown = JSON.parse(readFileSync(path, 'utf8'))
		return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
			? (parsed as Record<string, unknown>)
			: undefined
	} catch {
		return undefined
	}
}

// Returns a reason when the value is invalid, else the parsed value.
function validate(key: ConfigKey, raw: unknown): { ok: true; value: number | string } | { ok: false; reason: string } {
	if (key !== 'mode') {
		const n = typeof raw === 'string' && raw.trim() !== '' ? Number(raw) : raw
		if (typeof n === 'number' && Number.isInteger(n) && n >= 1) return { ok: true, value: n }
		return { ok: false, reason: `${key} must be a whole number of at least 1` }
	}
	if (MODES.includes(raw)) return { ok: true, value: raw as string }
	return { ok: false, reason: 'mode must be default or tdd' }
}

/** `flakyReruns` in its typed form, which is a number. */
export function flakyReruns(loc: ConfigLocation): number {
	return Number(getConfig('flakyReruns', loc).value)
}

/** `specReviewRounds`, how many rounds of a spec's review may fail, with the layer that set it. */
export function specReviewRounds(loc: ConfigLocation): { value: number; source: Source } {
	const { value, source } = getConfig('specReviewRounds', loc)
	return { value: Number(value), source }
}

// E4, E6: a layer answers only with a valid value, and answers it in its typed form, so `"3"` reads as 3.
export function getConfig(key: ConfigKey, loc: ConfigLocation): { value: number | string; source: Source } {
	for (const where of ['repo', 'user'] as const) {
		const file = readFile(configPath(where, loc))
		if (!file || !Object.hasOwn(file, key)) continue
		const v = validate(key, file[key])
		if (v.ok) return { value: v.value, source: where }
	}
	return { value: DEFAULTS[key], source: 'default' }
}

export function setConfig(
	key: ConfigKey,
	raw: string,
	where: 'repo' | 'user',
	loc: ConfigLocation,
): { ok: true; value: number | string; path: string } | { ok: false; reason: string } {
	const v = validate(key, raw)
	if (!v.ok) return v
	const path = configPath(where, loc)
	const current = readFile(path)
	// E9: rewriting a file that cannot be read would drop everything else in it.
	if (!current) return { ok: false, reason: `${path} does not hold a JSON object, so nothing was written` }
	const next = { ...current, [key]: v.value }
	mkdirSync(dirname(path), { recursive: true })
	writeFileSync(path, `${JSON.stringify(next, null, '\t')}\n`)
	return { ok: true, value: v.value, path }
}
