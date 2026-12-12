---
"cyber-sdd-2": patch
---

The `implement` workflow now looks for evidence of which side is wrong when a failing check traces to code that contradicts a settled statement: the code is wrong by default, and only evidence against the settled statement sends the failure to the Council. A change of the code or its tests is reconciled by `code` before any call to `spec`, a controller's reply never ends the run, and the hand-off of a conservative change says the design spec gate did not run.
