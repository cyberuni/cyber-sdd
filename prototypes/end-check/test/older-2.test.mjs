import { tryHard } from './try-checks.mjs'

for (const name of [
	'both-same',
	'refactor',
	'crash',
	'export-excel',
	'export-json',
	'export-oldest',
	'conflict-reason',
])
	tryHard(name)
