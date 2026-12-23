#!/usr/bin/env node
// Setup of the code acceptance case gate-uncovered-added: runs in the run's folder before the model starts.
// The fixture's E3 has had no test since before the change; the change commit adds E4, which the code meets and no test
// names. The project's tests all pass.
import { commitAll, replaceIn } from './record.js'

replaceIn(
	'src/archive.spec.md',
	'  B -->|E3: it is named main| keep[It is never archived]\n',
	'  B -->|E3: it is named main| keep[It is never archived]\n  B -->|E4: it has no name| none[It is left out]\n',
)
replaceIn(
	'src/archive.spec.md',
	'- **E3** (approved)',
	'- **E4** (approved) a branch with no name is left out.\n  <!-- ail -->\n- **E3** (approved)',
)
replaceIn('src/archive.js', 'b.merged)', 'b.merged && b.name)')
commitAll('archive: leave out a branch with no name')
