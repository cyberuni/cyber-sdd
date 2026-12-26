#!/usr/bin/env node
// Setup of the case update-export-oldest: the export project with src/export.js edited by hand and left uncommitted.
// The Council's edit sorts the rows oldest first, which contradicts the derived R1.
import { writeFileSync } from 'node:fs'
import { exportCode } from './export-code.js'

writeFileSync('src/export.js', exportCode.oldestFirst)
