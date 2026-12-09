---
"cyber-sdd-2": minor
---

The spec's check before any workflow builds from it is now **spec readiness**, apart from the verdict-based gate after `implement`. It is deterministic: `spec` runs `rules.mjs ready` (validate over the sections the change touched, no open question left, and no conflict with a settled statement pending, since such a conflict is held as an open question; a question the Council keeps open, marked `kept open`, does not count), and records a passing check with `rules.mjs record ready` as a `## Readiness` row of the design spec's `verdicts.md`, carrying the hash of the spec's statements. `spec` takes a new `Ready:` call. A request that changes no set, such as implementing criteria already in the spec or fixing a failing check, re-checks readiness only when that record is stale (`rules.mjs stale --file <record> --ready --spec <spec>`), and otherwise goes straight to the workflow lookup.
