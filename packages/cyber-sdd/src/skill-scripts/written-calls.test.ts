import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'
import { takes, USAGE } from './arguments.js'
import type { Subcommand } from './rules.js'
import { packageRoot } from './run-setup.js'

const isCommand = (word: string | undefined): word is Subcommand => word !== undefined && Object.hasOwn(USAGE, word)

/** The words of a call as a shell gives them, a placeholder as one word, and the brackets, dots, and `|` of a usage form left out. */
function words(call: string): string[] {
	const plain = call
		.replace(/\\\s/g, ' ')
		.replace(/<[^<>]*>/g, 'X')
		.replace(/\[|\]|\.\.\.|…/g, ' ')
	return [...plain.matchAll(/(?:"[^"]*"|'[^']*'|[^\s"'])+/g)].map((m) => m[0].replace(/["']/g, ''))
}

/** The call a code span writes, as its words, or undefined when it writes none. */
function callIn(span: string): string[] | undefined {
	// `--build` is a flag of `build.mjs` alone, whose `check` shares its name with a `rules.mjs` command
	if (span.includes('--build')) return undefined
	const [, after] = /rules\.mjs\s+(.*)/.exec(span) ?? []
	const all = words(after ?? span)
	if (!isCommand(all[0])) return undefined
	const form = USAGE[all[0]].some((u) => u.split(' ')[1] === all[1] && /^[a-z]+$/.test(all[1] ?? ''))
	return after !== undefined || form || all.some((w) => w.startsWith('--')) ? all : undefined
}

function refusal(call: string[]): string | undefined {
	try {
		takes(call[0] as Subcommand, call.slice(1))
	} catch (e) {
		return (e as Error).message
	}
}
/** Whether the command, in the form the call names, takes the flag, with a value or without one. */
const takesFlag = (call: string[], flag: string): boolean =>
	[[flag, 'X'], [flag]].some(
		(end) => refusal([...call.slice(0, 2).filter((w) => !w.startsWith('--')), ...end]) === undefined,
	)

/**
 * What is wrong with the calls a text writes in its code spans: a call that is refused or not served, and a flag named
 * alone that no call of the text takes, `other` naming the flags of another script the text calls. `serves` says what the
 * script serves that a span runs.
 */
function faults(text: string, serves: (span: string) => readonly string[], other = ''): string[] {
	// Each line of a fenced block is a call of its own; a comment in it is not.
	const fenced = [...text.matchAll(/^ *```sh\n([\s\S]*?)^ *```$/gm)].flatMap((m) =>
		(m[1] as string).split('\n').filter((line) => line.trim() && !line.trim().startsWith('#')),
	)
	const spans = text
		.replace(/^ *```[a-z]*\n[\s\S]*?^ *```$/gm, '')
		.split(/\n\s*\n/)
		.flatMap((p) => [...p.replace(/\s+/g, ' ').matchAll(/`([^`]+)`/g)].map((m) => m[1] as string))
	const written = [...fenced, ...spans].flatMap((span) => {
		const call = callIn(span)
		return call ? [{ call, served: serves(span) }] : []
	})
	const calls = written.map((w) => w.call)
	const named = [...calls, ...spans.map(words).filter((w) => w.length === 1 && isCommand(w[0]))]
	return [
		...written.flatMap(({ call, served }) => {
			const why =
				refusal(call) ??
				(served.includes(call[0] as string) ? undefined : `the script of this skill does not serve ${call[0]}`)
			return why ? [`${call.join(' ')}: ${why}`] : []
		}),
		...spans.flatMap((span) => {
			const flag = /^--[a-z][a-z-]*/.exec(span)?.[0]
			if (flag === undefined || other.includes(flag) || named.some((c) => takesFlag(c, flag))) return []
			return [`${span}: no call of this text takes ${flag}`]
		}),
	]
}

const markdown = (dir: string): string[] =>
	readdirSync(dir, { recursive: true, withFileTypes: true })
		.filter((f) => f.isFile() && f.name.endsWith('.md'))
		.map((f) => join(f.parentPath, f.name))

const skills = join(packageRoot, 'skills')
const scripts = join(packageRoot, 'src/skill-scripts')
/** The usage of `build.mjs`, the one other script whose flags the texts and messages name (build.spec.md). */
const BUILD = readFileSync(join(scripts, 'build/sdd.ts'), 'utf8')
/** The entry file of each skill's script, which lists the commands it serves. */
const ENTRY: Record<string, string> = {
	'code-controller': 'code',
	'spec-controller': 'spec',
	'implement-workflow': 'implement',
	'config-sdd': 'config-sdd',
	sdd: 'sdd',
}
const quoted = (file: string): string[] =>
	[...readFileSync(file, 'utf8').matchAll(/'([a-z-]+)'/g)].map((m) => m[1] as string)

describe('the calls an agent is told to make', () => {
	it.each(Object.entries(ENTRY))('E6: each call the texts of %s write is one its script takes', (skill, entry) => {
		const served = quoted(join(scripts, 'rules', `${entry}.ts`))
		const select = readFileSync(join(packageRoot, 'src/skill-scripts/code/select.ts'), 'utf8')
		const texts = markdown(join(skills, skill)).filter((f) => /\/(SKILL\.md|references\/[^/]+\.md)$/.test(f))
		expect(texts.length).toBeGreaterThan(0)
		expect(
			texts.flatMap((f) => {
				const text = readFileSync(f, 'utf8')
				// A text that runs another skill's script by its path is held to what that one serves, but for a call that names
				// the path of its own.
				const [, other = ''] = /\.\.\/([a-z-]+)\/scripts\/rules\.mjs/.exec(text) ?? []
				const own = ENTRY[other] ? quoted(join(scripts, 'rules', `${ENTRY[other]}.ts`)) : served
				const serves = (span: string) => (span.includes("<this skill's folder>/scripts/rules.mjs") ? served : own)
				const flagsElsewhere = `${text.includes('select.mjs') ? select : ''}${text.includes('build.mjs') ? BUILD : ''}`
				return faults(text, serves, flagsElsewhere).map((x) => `${relative(skills, f)}: ${x}`)
			}),
		).toEqual([])
	})

	it('E6: each call and flag a script prints is one a command takes', () => {
		const sources = readdirSync(join(packageRoot, 'src'), { recursive: true, encoding: 'utf8' }).filter(
			(f) =>
				f.endsWith('.ts') &&
				!/\.(test|fixture)\.ts$|^(app\.ts$|skill-scripts\/([a-z-]+-evals|code\/select|arguments|written))/.test(f),
		)
		const all = Object.keys(USAGE).map((c) => [c])
		const found = sources.flatMap((f) => {
			const text = readFileSync(join(packageRoot, 'src', f), 'utf8')
				.replace(/^\s*(\/\/|\/?\*).*$/gm, '')
				.replace(/\$\{(?:[^{}]|\{[^{}]*\})*\}/g, 'X')
			// A message is a string with a space in it; its code spans are written \` in a template and ` in a quoted string.
			const messages = [...text.matchAll(/`(?:\\.|[^`\\])*`|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"/g)]
				.map((m) => m[0].slice(1, -1).replace(/\\([`'"])/g, '$1'))
				.filter((m) => m.includes(' '))
			return messages.flatMap((m) => {
				const calls = [...m.matchAll(/`([^`]+)`/g)].map((x) => callIn(x[1] as string)).filter((c) => c !== undefined)
				// What is left names flags on their own; a git command's are git's.
				const alone = m.includes('\n')
					? []
					: (m.replace(/`[^`]*`|git .*/g, '').match(/(?<=\s|^)--[a-z][a-z-]+(?![a-z-]*=)/g) ?? [])
				return [
					...calls.flatMap((c) => refusal(c) ?? []),
					...alone
						.filter((flag) => !(f === 'sdd/build.ts' && BUILD.includes(flag)))
						.filter((flag) => !all.some((c) => takesFlag(c, flag)))
						.map((flag) => `no command takes ${flag}: ${m}`),
				].map((x) => `${f}: ${x}`)
			})
		})
		expect(found).toEqual([])
	})
})
