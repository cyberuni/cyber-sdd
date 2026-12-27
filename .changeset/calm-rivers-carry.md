---
"cyber-sdd": minor
---

A hand edit of code now travels up to the spec through the workflow that owns the code. **This is not reliable yet:** in our tests a run often stopped early, or left part of the edit out of the spec. After a hand edit, read what changed in the spec before you rely on it. A simpler and better tested way is planned for a later release.

How it is meant to work:

- An edit that fails only because the spec is behind passes its check. `code-controller` derives what it means, `implement-workflow` has `spec-controller` place it, and questions come back to you through `sdd`. No Ask is sent for a plain code edit.
- A feature started from its code goes the same way.
- A change is compared with the spec from the top down, then by state. `rules.mjs repair` takes `--from-code`.
- The Oracle and the Architect also check the project spec and architecture spec on the way up, and the final report names each statement changed because of code, with its commit.
- The check of a hand edit is the project's test script. The judge reads the edit once, at the workflow's gate, after the spec is placed. What it finds, a quality fault or a departure from a settled architecture statement, is fixed without asking, in its own commit after your edit, and named in the final report. When the fix would change behavior or does not pass, your edit is kept as written.
- The words and the state of an approved, decided, or accepted statement change only on a decision of the Council: `rules.mjs update`, `create`, and `remove` refuse without it (`--add-decided-by`, `--decided-by`).
- Spec readiness counts the statements a change added or reworded, and any they conflict with (`rules.mjs ready --statements`). Older findings are reported and no longer hold the change, and the readiness row names the statements graded.
- The judge does not fault a hand edit for reaching further than the criteria need.
