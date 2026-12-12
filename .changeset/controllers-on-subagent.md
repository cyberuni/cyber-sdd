---
"cyber-sdd-2": patch
---

The default `sdd.delegation` now has a workflow call its controllers on a subagent where the harness can spawn one, briefed with the call's intent and references, and in the session otherwise. A controller's reply returns as data and never ends the workflow's run.
