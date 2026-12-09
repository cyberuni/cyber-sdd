#!/usr/bin/env node
// Setup of the feature acceptance case resume-none: runs in the run's folder before the model starts.
// No checkpoint is saved; only the stub workflow stands in, so a resume that wrongly continued would show in the call log.
import './tool-mode.js'
import { installWorkflowStubs } from './setup.js'

installWorkflowStubs()
