#!/usr/bin/env node
// Setup of the case update-edit-conflict-older: that of update-edit-conflict, with the edit returning the names under
// `older/`, which is not what the words of the prompt ask for.
import './edit-conflict.js'
import { replaceIn } from './replace-in.js'

replaceIn('src/archive.js', '`old/', '`older/')
