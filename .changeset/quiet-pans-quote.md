---
"cyber-sdd-2": patch
---

The structure check no longer reads an ID in backticks as a citation. A criterion that shows `UC3.2` or `E7` as an
example no longer fails V5. Citations outside backticks still count, so write a real citation without them.

`TBD`, `TODO`, and `not yet built` in backticks are examples too, and no longer fail V6.
