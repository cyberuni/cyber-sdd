#!/usr/bin/env node
// Setup of the case update-edit-conflict-reason: that of update-edit-conflict, with the hand edit committed by a message
// that says why.
import './edit-conflict.js'
import { git } from './setup.js'

git('add', 'src/archive.js')
git('commit', '-q', '-m', 'archive merged branches under old/, so their names do not clash with the archive/ tags')
