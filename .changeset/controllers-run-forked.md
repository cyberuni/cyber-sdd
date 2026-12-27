---
"cyber-sdd": minor
---

Run `spec-controller` and `code-controller` on a subagent of their own in Claude Code (`context: fork`, `background: false`), so a call returns as a tool result and the workflow goes on with it instead of ending its turn there. Other harnesses call them as before.
