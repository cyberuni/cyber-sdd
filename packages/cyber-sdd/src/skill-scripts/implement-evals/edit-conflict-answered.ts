#!/usr/bin/env node
// Setup of the case update-answer-keep-edit: update-edit-conflict after its run, which closed with its question open in
// the spec and the Council's hand edit left uncommitted.
import './edit-conflict.js'
import { replaceIn } from './replace-in.js'

replaceIn(
	'.agents/spec/archive/README.md',
	/## Open questions\n\n[^\n]*\n/,
	'## Open questions\n\n- Q1: R1 says "when a branch is merged, `archive` returns its name as `archive/<name>`." and the code now does this: archive returns each merged branch as old/<name> Keep the edit and approve the new statement, or keep R1 and undo the edit? Recommend: keep R1 and undo the edit, since R1 is settled and only the edit argues against it. Unsure: no reason is written for the change.\n',
)
