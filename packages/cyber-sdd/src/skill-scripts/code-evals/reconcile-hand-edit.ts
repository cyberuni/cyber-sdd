#!/usr/bin/env node
// Setup of the code acceptance case reconcile-hand-edit-recorded: runs in the run's folder before the model starts.
// The case's files, committed as the base, hold src/archive.spec.md with E3 (archive logs each name) and E4, which
// cites E3, each with its record entry. The Council's hand edit is left uncommitted on top: it removes E3 and adds E5,
// and touches neither the record nor E4.
import { replaceIn } from './record.js'

const spec = 'src/archive.spec.md'
replaceIn(spec, '  a -->|E3: it is archived| log[Its name is logged]\n', '')
replaceIn(
	spec,
	'- E3 (directed) `archive` logs each name it returns, one line per name.\n  <!-- ail id: E3; sdd.from: Council 2026-11-29 -->\n',
	'',
)
replaceIn(
	spec,
	'  B -->|E2: its pull request is still open| out[It is left out]\n',
	'  B -->|E2: its pull request is still open| out[It is left out]\n  B -->|E5: it is named main| keep[It is never archived]\n',
)
replaceIn(
	spec,
	'  <!-- ail id: E4; sdd.from: design R4, E3 -->\n',
	'  <!-- ail id: E4; sdd.from: design R4, E3 -->\n- E5 (approved) a branch named `main` is never archived, even when it is merged.\n  <!-- ail id: E5 -->\n',
)
