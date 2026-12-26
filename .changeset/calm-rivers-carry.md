---
"cyber-sdd": minor
---

A hand edit of code now travels up to the spec through the workflow that owns the code:

- An edit that fails only because the spec is behind passes its check. `code-controller` derives what it means, `implement-workflow` has `spec-controller` place it, and questions come back to you through `sdd`. No Ask is sent for a plain code edit.
- A feature started from its code goes the same way.
- A change is compared with the spec from the top down, then by state. `rules.mjs repair` takes `--from-code`.
- The Oracle and the Architect also check the project spec and architecture spec on the way up, and the final report names each statement changed because of code, with its commit.
