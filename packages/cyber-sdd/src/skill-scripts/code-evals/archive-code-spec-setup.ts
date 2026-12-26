#!/usr/bin/env node
// Setup of the case reconcile-conflict: the fixture with a code spec for its changed src/archive.js, committed, so the
// gate of the hand edit has a code criterion to record a row for.
import { addArchiveCodeSpec } from '../implement-evals/archive-code-spec.js'

addArchiveCodeSpec()
