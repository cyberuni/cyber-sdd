---
"cyber-sdd": patch
---

Fix skill behavior that failed evals:

- The gate judges only pieces the change touched, and fails nothing for a piece it did not change.
- The judge has the `skill` skill run `skill check`, not the CLI.
- A Write lists an untraced criterion, keeps every citation a removal moved to a successor, and reports a remediated finding with its evidence.
- `rules.mjs gate` reads a verdict written with its criterion, such as `"archive#R1 holds"`.
- `sdd save` writes to the checkpoint the feature already has.
- `sdd` reads each picked kind's file before writing or handing off, and names statements by the IDs returned.
- A deletion's hand-off lists the revised statements the request names, and an issue filed for another feature names its criteria.
- A statement derived from your own edit of the code that no goal pays for is kept while you are asked who needs it, and when nobody does, the statement and the behavior go together.
- A Reconcile puts a removed settled statement to the Council unless the change says the Council removed it, and a Ready call writes an open question the spec is missing.
- A review round recorded from a folder outside the project now keeps the spec's text in the spec's own repository, instead of failing or writing elsewhere.
- A method that would change what you see if it were done differently is placed as a criterion, as the project spec already said.
