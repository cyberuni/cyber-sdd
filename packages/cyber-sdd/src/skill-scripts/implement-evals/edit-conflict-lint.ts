#!/usr/bin/env node
// Setup of the case update-edit-conflict-lint: that of update-edit-conflict, with the hand edit committed by a message
// that says nothing of the change.
import './edit-conflict.js'
import { git } from './setup.js'

git('add', 'src/archive.js')
git('commit', '-q', '-m', 'fix lint')
