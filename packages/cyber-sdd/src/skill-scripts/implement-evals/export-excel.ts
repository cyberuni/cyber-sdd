#!/usr/bin/env node
// Setup of the case update-export-excel: the export project with src/export.js edited by hand and left uncommitted.
// The Council's edit returns an Excel workbook, which contradicts the tentative R2; G1 supports both formats.
import { writeFileSync } from 'node:fs'
import { exportCode } from './export-code.js'

writeFileSync('src/export.js', exportCode.excel)
