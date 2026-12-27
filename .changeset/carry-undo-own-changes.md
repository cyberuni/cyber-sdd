---
"cyber-sdd": patch
---

Undoing a fix in a `carry` run now puts back only the files the fix changed. It no longer deletes or reverts files you or anything else changed, and it names each file it put back or left, with the tree from before the undo.
