---
"cyber-sdd-2": patch
---

`record ready` no longer takes `--self-judged`: a readiness row names the spec judge by its model with `--judge`, and `--judge self-judged` is refused. A judge always runs on a subagent, so `stale --ready` no longer lets a row whose `Judge` cell reads `self-judged` stand: it is no judged pass, and the reply says to have the spec judged.
