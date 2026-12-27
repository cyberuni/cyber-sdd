// The `code` skill's rules.mjs (parent spec R202): the subcommands its skill text calls, from the shared table.
import { main } from '../cli.js'
import { serve } from '../rules.js'

main(() =>
	serve(
		[
			'carry',
			'concerns',
			'record',
			'roll-up',
			'gate',
			'hash',
			'stale',
			'already-failing',
			'flaky',
			'next',
			'verdict',
			'uncovered',
			'release',
			'leftovers',
			'check',
			'check-spec',
			'create',
			'read',
			'update',
			'compact',
			'remove',
			'renumber',
			'entry',
			'create-spec',
			'write-section',
			'move-section',
			'remove-spec',
			'move',
			'move-statement',
			'format',
			'seal-tests',
			'tdd',
		],
		process.argv.slice(2),
	),
)
