---
"cyber-sdd": minor
---

A hand edit of the code no longer brings back older commits it already compared. The agent marks how far it got with the new `rules.mjs edits <feature> --compared`, one line in the feature's `changes.md`, and the next hand edit starts after it. Until a feature has that line, every older commit is compared, however many, except one that only changed the version of a JSON file. What an older commit does that the spec never said is added as a derived line, named apart in the report, and you are asked to settle or correct it. `otherFeatures` of `rules.mjs edits` now lists features only, each with the edited files it shares.

Asking for a change of a code spec, the `<name>.spec.md` beside a code file, now goes to `code-controller`. It went to `spec-controller`, which writes none.
