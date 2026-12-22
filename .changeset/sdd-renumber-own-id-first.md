---
"cyber-sdd-2": patch
---

`rules.mjs renumber` and `remove` no longer take a spec's citation of its own statement for a citation of a parent's or a child's statement with the same ID. Before, renumbering `R1` in a child spec rewrote what cited `R1` in the parent.
