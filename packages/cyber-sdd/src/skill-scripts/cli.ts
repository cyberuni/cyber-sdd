// The plumbing the skill scripts share (parent spec R201): flag parsing, JSON output, and the exit codes.
export class UsageError extends Error {}

/** A result that is printed as JSON like any other and then fails the command (exit 1), as a check that found a fault does. */
export class Failed {
	constructor(readonly result: unknown) {}
}

export const out = (v: unknown): void => {
	process.stdout.write(`${JSON.stringify(v)}\n`)
}

// Splits `--name value` flags from positionals; a flag may repeat. A name in `bare` is a flag with no value.
export function parse(args: string[], bare: string[] = []): { flags: Map<string, string[]>; rest: string[] } {
	const flags = new Map<string, string[]>()
	const rest: string[] = []
	for (let i = 0; i < args.length; i++) {
		const a = args[i] as string
		if (!a.startsWith('--')) {
			rest.push(a)
			continue
		}
		const name = a.slice(2)
		if (bare.includes(name)) {
			flags.set(name, [...(flags.get(name) ?? []), 'true'])
			continue
		}
		const value = args[++i]
		if (value === undefined) throw new UsageError(`--${name} needs a value`)
		flags.set(name, [...(flags.get(name) ?? []), value])
	}
	return { flags, rest }
}

export function one(flags: Map<string, string[]>, name: string): string {
	const v = flags.get(name)
	if (v?.length !== 1) throw new UsageError(`--${name} is required once`)
	return v[0] as string
}

/** Runs a command, prints its result as JSON, and sets the exit code: 2 for a usage error, 1 for any other failure. A command may answer with a promise, as the one that fetches does. */
export function main(run: () => unknown): void {
	const fail = (e: unknown): void => {
		if (e instanceof Failed) {
			out(e.result)
			process.exitCode = 1
			return
		}
		process.stderr.write(`${e instanceof Error ? e.message : String(e)}\n`)
		process.exitCode = e instanceof UsageError ? 2 : 1
	}
	try {
		const result = run()
		if (result instanceof Promise) result.then(out, fail)
		else out(result)
	} catch (e) {
		fail(e)
	}
}
