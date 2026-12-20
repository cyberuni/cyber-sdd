#!/usr/bin/env node
import { createApp } from './app.js'
import { runSpecCommand } from './spec-command.js'

// `spec` takes the commands' own flags and prints their JSON as `rules.mjs` does (spec-integrity R342), so it is
// handed the rest of the line before the command tree parses it.
if (process.argv[2] === 'spec') {
	runSpecCommand(process.argv.slice(3))
} else {
	createApp()
		.parse(process.argv)
		.catch((error: unknown) => {
			console.error(`cyber-sdd-2: ${error instanceof Error ? error.message : String(error)}`)
			process.exit(1)
		})
}
