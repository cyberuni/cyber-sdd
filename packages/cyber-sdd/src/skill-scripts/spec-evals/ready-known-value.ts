#!/usr/bin/env node
// Setup of the spec acceptance case ready-known-value: runs in the run's folder before the model starts.
// The base commit's R2 already names the prefix `archive/`. R10, left uncommitted, is the change, and names it as well.
import { commitAll, replaceIn } from '../code-evals/record.js'

const path = '.agents/spec/archive/README.md'
replaceIn(
	path,
	'each archived branch points at the commit',
	'each archived branch is kept as `archive/<name>` and points at the commit',
)
commitAll('spec: name the prefix of an archived branch')
replaceIn(
	path,
	'prints the names of the branches that run archived, in',
	'prints the branches that run archived, each as `archive/<name>`, in',
)
