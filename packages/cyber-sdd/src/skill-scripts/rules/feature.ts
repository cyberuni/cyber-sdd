// The `feature` skill's rules.mjs (parent spec R202): the subcommands its skill text calls, from the shared table.
import { main } from '../cli.js'
import { serve } from '../rules.js'

main(() => serve(['gate', 'stale', 'known-issues', 'compare', 'leftovers'], process.argv.slice(2)))
