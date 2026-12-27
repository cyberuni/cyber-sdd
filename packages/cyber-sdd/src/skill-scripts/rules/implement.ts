// The `implement` skill's rules.mjs (parent spec R202): the subcommands its skill text calls, from the shared table.
import { main } from '../cli.js'
import { needsSpec, serve } from '../rules.js'

main(() => {
	const argv = process.argv.slice(2)
	needsSpec(argv)
	return serve(
		['carry', 'gate', 'held', 'stale', 'compare', 'leftovers', 'revisions', 'check-seal', 'tdd', 'config'],
		argv,
	)
})
