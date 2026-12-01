---
"cyber-sdd-2": patch
---

spec no longer ships `scripts/rules.mjs`: since the roll-up moved to the workflow (R186), nothing in spec reads a standing row's staleness. Slash-command trigger cases are marked as known failures pending cyber-agentkit#437.
