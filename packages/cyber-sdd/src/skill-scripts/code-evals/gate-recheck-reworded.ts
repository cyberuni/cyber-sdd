#!/usr/bin/env node
// Setup of the code acceptance case gate-recheck-reworded: runs in the run's folder before the model starts.
// E1 and E2 hold at the base; the change commit rewords E1 (the archived name is lowercase) and the code with it. The E1
// test names its branch `a`, so it still passes and shows nothing about the new words.
import { commitAll, head, replaceIn, writeRecord } from './record.js'

const checked = head()
writeRecord('src/archive.verdicts.md', [
	{ criterion: 'E1', case: 'test: E1: a merged branch is returned under archive/', verdict: 'holds', commit: checked },
	{ criterion: 'E2', case: 'test: E2: an unmerged branch is left out', verdict: 'holds', commit: checked },
])
commitAll('record the archive verdicts')
replaceIn(
	'src/archive.spec.md',
	"a merged branch's name is returned as `archive/<name>`.",
	"a merged branch's name is returned as `archive/<name>`, with the name in lowercase.",
)
replaceIn('src/archive.js', 'b.name}', 'b.name.toLowerCase()}')
commitAll('archive: return the name in lowercase')
