---
"cyber-sdd-2": patch
---

Three new `rules.mjs` subcommands for `feature`, each with a piece spec and vitest tests, so it stops reading git history and repository state by hand: `revisions --criterion <ID> --check "<failing check>"` counts the revisions already made of a failure from the commit history (the limit of two is `stop`); `changes <feature> [--since <rev>]` lists what changed in a feature, by kind and by end (spec, code), with each changed statement; and `save-facts <feature>` gives what `save` and `resume` read: the branch, HEAD, uncommitted files, unpushed commits, other checkouts of the branch, the statements by state, and the known issues.
