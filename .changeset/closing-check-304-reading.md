---
"cyber-sdd-2": minor
---

`check-spec` now reports a `tests:` path, a realization heading or `Untraced` item, and a verdict row that name nothing, lists the reference kinds it covered, and reports padded or uncited duplicate labels. Only `metadata.ail: "1.0"` opts a file in. `read` lists test names, verdict rows, and realization keys among a statement's citers, and `ready` sees a removal mark held only in the registry. A `sdd.decided-by` source may now be followed only by one list identifier or a braced group of them, and a decision ID with a letter suffix, as `F4b`, no longer resolves.

`check-spec` now reads test names: an ID in the name of an `it`, `test`, or `describe` of a file a code spec lists must resolve, or the check fails with the file and line. In a file two code specs list, one resolving it is enough. A command also refuses a change that would leave such a name.

- A bare ID is read only with the prefix `E` or `UC`, and only where it opens the name (alone or in a comma-separated list of IDs) or stands in parentheses or square brackets (alone or in such a list). `gives E404`, `S3`, and `SHA256` are words. This limits only what the check reports: `read`, `renumber`, `move-statement`, and `remove` still find the ID of a statement that exists anywhere in a name, as in `spec-controller E57:`.
- `<key>#<ID>` is read anywhere in a name, but only when a code spec that lists the file declares the key. A mistyped key passes.
- In a JavaScript or TypeScript file, a title written inside a string or a comment is no longer read as a test name. Titles are read by the file's tokens. A file in another language, or one the tokens cannot read, is read by its text as before.

In a realization, only `## R<n>` and an `## Untraced` item `- R<n>` are keys.

A verdict table is read when its separator row has fewer than three dashes, and only a bare ID in its first cell is judged. A row of a parent's `verdicts.md` that names a criterion of a child now fails: move the row to the child's `verdicts.md`.
