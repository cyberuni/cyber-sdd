#!/usr/bin/env node
// Setup of the case update-both-same: the Council edited R1 of the archive spec, src/archive.js, and the test by
// hand, all to `old/`, and left them uncommitted. They agree, so nothing is placed, and what is left is the review of
// the statement the Council wrote.
import { closeOldGap } from './close-old-gap.js'
import { replaceIn } from './replace-in.js'
import { git } from './setup.js'

const spec = '.agents/spec/archive/README.md'
closeOldGap()
git('tag', 'setup')
replaceIn(spec, 'returns its name as `archive/<name>`.', 'returns its name as `old/<name>`.')
replaceIn('src/archive.js', '`archive/', '`old/')
replaceIn('test/archive.test.js', "'archive/a'", "'old/a'")
replaceIn('test/archive.test.js', 'merged branches under archive/', 'merged branches under old/')
