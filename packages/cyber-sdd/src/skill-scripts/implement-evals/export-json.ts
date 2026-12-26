#!/usr/bin/env node
// Setup of the case update-export-json: the export project with src/export.js edited by hand and left uncommitted.
// The Council's edit returns JSON, which no spreadsheet opens directly, against the decided G1.
import { writeFileSync } from 'node:fs'
import { exportCode } from './export-code.js'

writeFileSync('src/export.js', exportCode.json)
