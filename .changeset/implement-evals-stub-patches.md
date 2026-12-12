---
"cyber-sdd-2": patch
---

The `implement` eval cases use cyber-agentkit 2.23.0's case keys. Each stubbed `spec` or `code` reply that claims a change now carries that change as a patch, verdict rows included. Two cases that call several skills get a turn cap of 40. The delete fixtures now show the state after the entry point's deletion, and `gate-code-wrong` checks that no spec statement changed, not that the tree is clean.
