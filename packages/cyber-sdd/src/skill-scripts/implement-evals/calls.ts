#!/usr/bin/env node
// The `calls` check of the acceptance evals, run from a case's `script` check in the run's folder, as
// `node "$SKILL_TEST_PLUGIN/skills/<skill>/evals/setup/calls.mjs" --skill rules --shape gate --contains known-issue`.
// It exits 0 when the run's calls match, 1 when they do not, and 2 for a usage error. See `call-check.ts`.
import { UsageError } from '../cli.js'
import { checkCalls } from './call-check.js'

try {
	const result = checkCalls(process.argv.slice(2), '.skill-test')
	process.stdout.write(`${result.message}\n`)
	process.exitCode = result.ok ? 0 : 1
} catch (error) {
	process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`)
	process.exitCode = error instanceof UsageError ? 2 : 1
}
