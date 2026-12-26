#!/usr/bin/env node
// Setup of the case update-edit-conflict: the both-ends project with R1 approved by the Council, committed and tagged
// `setup`, and src/archive.js then edited by hand to return the names under `old/`, left uncommitted.
import { addArchiveCodeSpec } from './archive-code-spec.js'
import { replaceIn } from './replace-in.js'
import { git } from './setup.js'

const spec = '.agents/spec/archive/README.md'
const record = '.agents/spec/archive/changes.md'
replaceIn(spec, '**R1** (derived)', '**R1** (approved)')
replaceIn(spec, '<!-- ail sdd.from: archive-code, UC1 -->', '<!-- ail sdd.from: G1, UC1 -->')
replaceIn(record, /(## R1\n\nRecord [^\n]*?)\(derived[^)]*\)/, '$1(approved, G1, UC1)')
git('add', spec, record)
git('commit', '-q', '-m', 'the Council approves archive R1')
addArchiveCodeSpec()
git('tag', 'setup')
replaceIn('src/archive.js', '`archive/', '`old/')
