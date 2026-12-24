---
"cyber-sdd-2": patch
---

`check-spec` now reports a `tests:` path, a realization heading or `Untraced` item, and a verdict row that name nothing, lists the reference kinds it covered, and reports padded or uncited duplicate labels. Only `metadata.ail: "1.0"` opts a file in. `read` lists test names, verdict rows, and realization keys among a statement's citers, and `ready` sees a removal mark held only in the registry. A `sdd.decided-by` source may now be followed only by one list identifier or a braced group of them, and a decision ID with a letter suffix, as `F4b`, no longer resolves.

`check-spec` now reads test names: an ID in the name of an `it`, `test`, or `describe` of a file a code spec lists must be that spec's own item, or `<key>#<ID>` through a key the spec declares, or the check fails with the file and line. Projects whose test names cite another spec's IDs by bare ID, or hold decision labels, must qualify or reword them. A command also refuses a change that would leave such a name. A title written inside a string or a comment is no longer read as a test name.
