// The `sdd` skill's rules.mjs (parent spec R202): the subcommands its skill text calls, from the shared table.
import { main } from '../cli.js'
import { serve } from '../rules.js'

main(() =>
	serve(
		[
			'project',
			'workflows',
			'questions',
			'known-issues',
			'held',
			'changes',
			'save-facts',
			'stale',
			'sdd-check',
			'sdd-status',
			'config',
		],
		process.argv.slice(2),
	),
)
