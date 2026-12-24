---
"cyber-sdd-2": patch
---

Make the commands do what their criteria say (cyber-sdd#304).

- `move` rewrites a `sdd.decided-by` path that the move would break, and a test name that names a spec file or a moved file by a path, through a key. It refused the former and left the latter. Any other path in a test name is left alone.
- A command that rewrites a test name changes the title itself, not the same words written earlier on the line.
- `remove`, `renumber`, and `move-statement` read a verdict row written in bold or as code, and keep the marks. `move-statement` and `remove` refuse a braced group in a test name that they cannot rewrite, naming the file and line.
- `move` to the path a spec already has is refused as having no effect.
- `create-spec` and `move` add `## References` to a child project spec that gains its first child, and `validate` holds a project spec with both a parent and children to the table of children, References, and the outcome sentence.
- `move-statement` names every range in the way of a refused move, and moves every verdict row of the statement.
- `update` refuses the whole call when one requested text, state, or why is already what the statement holds.
- Two rows of one ID in a project spec's `verdicts.md` are no longer reported as a duplicate label.
