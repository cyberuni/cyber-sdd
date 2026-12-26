#!/usr/bin/env node
// Setup of the case start-from-code-real: the base project with the archive spec removed and committed, so the
// feature has its code and test and no spec.
import { git } from './setup.js'

git('rm', '-r', '-q', '.agents/spec/archive')
git('commit', '-q', '-m', 'archive has code and no spec')
git('tag', 'setup')
