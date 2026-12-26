import { cli, result } from 'clibuilder'
import { homeHeader } from 'clibuilder/axi'
import { VERSION } from './version.js'

const description = 'Spec-Driven Development CLI, second generation'

/**
 * The `cyber-sdd` command tree.
 *
 * Built separately from the bin entry so tests and embedders can drive it
 * without the module parsing `process.argv` on import.
 */
export function createApp() {
	return cli({
		name: 'cyber-sdd',
		version: VERSION,
		description,
	}).default({
		description,
		examples: [
			{ command: 'cyber-sdd --help', description: 'Show the CLI schema' },
			{
				command: 'cyber-sdd spec check-spec',
				description: 'Check the spec reference graph, as rules.mjs check-spec does',
			},
		],
		run() {
			// No sub-commands exist yet, so the live data is the CLI's own identity.
			return result({ ...homeHeader({ description, bin: 'cyber-sdd' }), version: VERSION })
		},
	})
}
