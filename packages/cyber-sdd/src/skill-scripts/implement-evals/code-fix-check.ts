#!/usr/bin/env node
// Setup of the feature acceptance case code-fix-check: runs in the run's folder before the model starts.
// The last commit breaks src/archive.js so that the test in test/archive.test.js fails: the request to fix the failing
// check has a failing check to fix (implement-workflow.spec.md E120).
import { readFileSync, writeFileSync } from 'node:fs'
import { git } from './setup.js'

const file = 'src/archive.js'
const text = readFileSync(file, 'utf8')
const was = '.map((b) => `archive/${b.name}`)'
if (!text.includes(was)) throw new Error('src/archive.js is not the code this setup breaks')
writeFileSync(file, text.replace(was, '.map((b) => b.name)'))
git('commit', '-q', '-am', 'return the plain branch names')
