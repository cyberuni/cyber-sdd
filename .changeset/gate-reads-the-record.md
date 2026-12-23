---
"cyber-sdd-2": minor
---

The code gate reads its verdicts from the verdict record. `rules.mjs gate --file <name>.verdicts.md --script pass|fail --base <rev|none>` gives no result while a criterion has no row of the current commit and the current inputs, and prints the `record code` command for each one. Before, a run could type its verdicts, get a gate result, and record nothing. The form that takes verdicts as words stays for project criteria.
`record code --verdict known-failing` with no `--reason` takes the reason from a standing row that shows the failure is older, and otherwise says what the reason is.
