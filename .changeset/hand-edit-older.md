---
"cyber-sdd": minor
---

A hand edit of the code no longer brings back older commits it already compared. The agent marks how far it got with the new `rules.mjs edits <feature> --compared`, one line in the feature's `changes.md`, and the next hand edit starts after it. Until a feature has that line, every older commit is compared, however many, except one that only changed the version of a JSON file. What an older commit does that the spec never said is added as a derived line, named apart in the report, and you are asked to settle or correct it. `otherFeatures` of `rules.mjs edits` now lists features only, and only those that the edit in hand touches, each with the files it shares and the specs to compare them with. The agent compares such a feature with that edit alone, and leaves its older commits until it is edited itself. The edit in hand is the last commit listed, unless `--edit <commit>` names another.

Asking for a change of a code spec, the `<name>.spec.md` beside a code file, now goes to `code-controller`. It went to `spec-controller`, which writes none.
