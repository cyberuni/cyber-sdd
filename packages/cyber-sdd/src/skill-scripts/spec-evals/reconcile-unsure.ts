#!/usr/bin/env node
// Setup of the spec acceptance case reconcile-unsure: runs in the run's folder before the model starts.
// The case's files hold the edited R2. The base commit gets the old R2 (a merged branch whose pull request is still
// open), and the change commit edits it to the unresolved-review-thread wording, so the last commit is the edit.
import { commitAll, replaceIn } from '../implement-evals/record.js'

const edited = '`archive` leaves out a merged branch that has any unresolved review\n  thread.'
const old = '`archive` leaves out a merged branch whose pull request is still open.'
const path = '.agents/spec/archive/README.md'
replaceIn(path, edited, old)
commitAll('spec: archive R2 as the Council first wrote it')
replaceIn(path, old, edited)
commitAll('spec: edit archive R2')
