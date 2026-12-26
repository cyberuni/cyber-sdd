---
'cyber-sdd': minor
---

`/cyber-sdd:sdd` has three new commands, and none of them changes a file:

- `check [feature]` runs the spec checks by script and gives pass or fail.
- `status [feature]` shows what is recorded about each feature: readiness, verdicts out of date, open questions, and what is assumed.
- `help`, or `/cyber-sdd:sdd` alone, lists the commands.

**Breaking:** the script's `rules.mjs validate` is now `rules.mjs check`, with no alias. The command that turned a test or eval result into a verdict, formerly `rules.mjs check`, is now `rules.mjs verdict`.
