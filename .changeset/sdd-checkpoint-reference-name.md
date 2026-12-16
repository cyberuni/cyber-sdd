---
"cyber-sdd-2": patch
---

`sdd`'s save and resume steps name the plugin's `checkpoint.extensions` reference by name instead of a path inside the skill that does not exist, so `skill check` no longer fails them on SHP-2.
