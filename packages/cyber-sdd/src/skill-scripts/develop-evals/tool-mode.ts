// Imported first by every setup script that installs the eval tools: the tools run a copy of that setup script, so
// when it is run as a tool (`eval-tools.mjs shim ...`, `eval-tools.mjs reply ...`) it does the tool's work and exits
// before the setup's own code runs.
import { runTool } from './eval-tools.js'

const code = runTool(process.argv.slice(2))
if (code !== undefined) process.exit(code)
