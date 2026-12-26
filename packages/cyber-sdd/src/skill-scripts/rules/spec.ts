// The `spec` skill's rules.mjs (parent spec R202): the subcommands its skill text calls, from the shared table.
import { main } from '../cli.js'
import { serve } from '../rules.js'

main(() =>
	serve(
		[
			'record',
			'rounds',
			'hold',
			'release',
			'hash',
			'stale',
			'check',
			'check-spec',
			'create',
			'create-spec',
			'write-section',
			'read',
			'update',
			'compact',
			'remove',
			'renumber',
			'entry',
			'move',
			'move-statement',
			'remove-spec',
			'format',
			'verify-urls',
			'ready',
			'lint',
			'statement',
			'next-id',
			'repair',
			'conservative',
			'deprecate',
			'facts',
		],
		process.argv.slice(2),
	),
)
