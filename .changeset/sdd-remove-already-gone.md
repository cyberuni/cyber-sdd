---
"cyber-sdd-2": patch
---

Removing a statement that was already deleted from its spec file by hand now finishes the removal. `rules.mjs remove` drops the record entry left behind, retires the ID, and rewrites the citers to the successor. With `none`, it names each citer that still needs a repair and writes nothing.
