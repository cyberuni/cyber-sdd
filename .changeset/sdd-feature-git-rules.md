---
"cyber-sdd-2": patch
---

Three new `rules.mjs` subcommands, each with a piece spec and vitest tests, so the skills stop reading git history and repository state by hand: `revisions --criterion <ID> --check "<failing check>"` of `implement` counts the revisions already made of a failure from the commit history (the limit of two is `stop`); `changes <feature> [--since <rev>]` of `sdd` lists what changed in a feature, by kind and by end (spec, code), with each changed statement; and `save-facts <feature>` of `sdd` gives what `save` and `resume` read: the branch, HEAD, uncommitted files, unpushed commits, other checkouts of the branch, the statements by state, and the known issues.
