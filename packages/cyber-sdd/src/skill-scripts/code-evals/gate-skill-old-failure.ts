#!/usr/bin/env node
// Setup of the code acceptance case gate-judge-skill-old-failure: runs in the run's folder before the model starts.
// The change edits one step of the skill and leaves its short description, which the base already has, as it was.
import { readFileSync, writeFileSync } from 'node:fs'

const skill = 'skills/export/SKILL.md'
writeFileSync(
	skill,
	readFileSync(skill, 'utf8').replace('then one line per row.', 'then one line per row, in the order read.'),
)
