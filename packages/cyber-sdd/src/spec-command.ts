// The spec-integrity commands on the `cyber-sdd-2` command line (spec-integrity R342): `cyber-sdd-2 spec <command> ...`.
// It runs the one table the `spec-controller` skill's `rules.mjs` runs (`serve` in src/skill-scripts/rules.ts), through
// the same `main`, so a command prints the same JSON and exits with the same code from either entry point.
import { main } from './skill-scripts/cli.js'
import { type Subcommand, serve } from './skill-scripts/rules.js'

const SPEC_COMMANDS = [
	'check-spec',
	'create',
	'read',
	'update',
	'remove',
	'renumber',
	'create-spec',
	'write-section',
	'move-section',
	'entry',
	'move',
	'move-statement',
	'format',
	'remove-spec',
	'verify-urls',
] as const satisfies readonly Subcommand[]

/** Runs `argv`, the words after `spec`, as `rules.mjs` runs its own: the result is printed as JSON, and the exit code is 0, 1 for a refusal, or 2 for a usage error. */
export function runSpecCommand(argv: string[]): void {
	main(() => serve(SPEC_COMMANDS, argv))
}
