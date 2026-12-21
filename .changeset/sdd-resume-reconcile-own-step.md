---
"cyber-sdd-2": patch
---

`/sdd:sdd resume` reconciles the changes since the save and lists the known issues as its own steps, before the checkpoint's next step, since `repobuddy:checkpoint` loads an extension's `reload` point as context and does not run it as steps. `/sdd:sdd save` records each uncommitted file under the checkpoint's `## Not in git` ([cyber-sdd#293](https://github.com/cyberuni/cyber-sdd/issues/293)).
