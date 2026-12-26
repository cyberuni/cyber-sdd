---
'cyber-sdd': patch
---

`/cyber-sdd:sdd status` counts each recorded verdict once, under one feature. A record that several features cite, or none, counts under `project-spec`. Before, every feature that cited a spec in the same folder counted it again.
