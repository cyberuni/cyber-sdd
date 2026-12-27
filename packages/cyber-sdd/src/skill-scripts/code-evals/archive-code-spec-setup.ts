#!/usr/bin/env node
// Setup of the case reconcile-conflict: the fixture with a code spec for its changed src/archive.js, committed, so the
// gate of the hand edit has a code criterion to record a row for. Then the Council's hand edit is made, uncommitted:
// `archive` no longer checks `merged`.
import { addArchiveCodeSpec } from '../implement-evals/archive-code-spec.js'
import { replaceIn } from '../implement-evals/replace-in.js'

addArchiveCodeSpec()
replaceIn('src/archive.js', '.filter((b) => b.merged)', '')
