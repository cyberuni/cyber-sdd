---
"cyber-sdd-2": patch
---

Fix what a gate-judge pass found in the eval tooling: the `calls` check rejects an unknown flag and orders `--before-skill` by the earliest matching call, and the plugin's references say that another tier may override them.
