// The `spec` skill's rules.mjs (parent spec R202): the subcommands its skill text calls, from the shared table.
import { main } from '../cli.js'
import { serve } from '../rules.js'

main(() =>
	serve(
		[
			'record',
			'rounds',
			'hash',
			'stale',
			'validate',
			'check-spec',
			'create',
			'create-spec',
			'read',
			'update',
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
			'migrate',
			'refs-migrate',
			'next-id',
			'repair',
			'conservative',
			'deprecate',
			'facts',
		],
		process.argv.slice(2),
	),
)
